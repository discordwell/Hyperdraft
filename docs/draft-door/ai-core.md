# The shared bot code: what is there, and what a bot core for ten games should be

Seat: reader of the shared bot code. Base: `hd-bots` at `c86569bdf` (cut from origin/main, 2026-12-12). Nothing in `src`, `tests`, `scripts` or `frontend` was changed.

Method, in one line: read `src/ai` (all but the per-game adapters, which were read only for their public surface, randomness and how they act on the game), the server's bot wiring, the bot-running scripts under `scripts/play`, and the bot tests; one probe (below) timed a decision and a state copy.

The probe: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/ai-core/probe_copy.py`. It plays one seeded MTG game (MONO_RED_AGGRO against DIMIR_CONTROL, hard Midrange `AIEngine` on both seats) for 8 turns on the loaded shared machine. Results:

| Measured | Value |
|---|---|
| 8 turns, wall time | 0.29 to 0.30 s |
| `AIEngine.get_action`, 172 calls (at most 7 legal actions) | median 0.8 ms, p90 1.6 ms, max 3.7 ms |
| `cloudpickle` dumps plus loads of the whole `Game` (120 objects, 63 interceptors) | 8.2 to 9.1 ms per round trip, 157 KB |
| `copy.deepcopy(game.state)` | 10.6 ms, and the copy is wrong (next line) |
| Interceptor closure of Soul Warden after `deepcopy(state)` | still holds the **original** object, not the copy's |
| The same closure after a `cloudpickle` round trip | holds the copy's object |

---

## 1. What `src/ai` holds, and who calls it

The "shared" core serves MTG only. None of the nine other games imports anything from it. One exception does almost nothing: `HearthstoneAIAdapter` builds an `AIEngine` (`src/ai/hearthstone_adapter.py:98`) and reads only `strategy.name` from it (`:1880`).

| Part | Lines | What it does | Called in a served game by | Called offline by | Tests |
|---|---|---|---|---|---|
| `engine.py` `AIEngine` | 2624 | MTG decisions. `get_action` scores each `LegalAction`: the strategy's score plus about 15 named terms (`scoring.py`), a second "deep" pass on the top candidates (`:1305-1359`), and random jitter. Also `make_choice` (targets, modes, scry, divide), attack and block planning, X-ability valuation (`:1531-1702`), and layer preparation | `session._get_ai_action` (`src/server/session.py:1398-1403`), `_handle_ai_choice` (`:1682-1693`) | `custom_set_tournament.play_one_game` (`scripts/play/custom_set_tournament.py:739-764`), `capability_test`, `mtg_spice_loop` | `test_ai*.py`, `test_targeting_integration.py` and others |
| `evaluator.py` `BoardEvaluator` | 717 | MTG board score in [-1, 1]: life, creature value, hand size, lands, threat, blockers, evasion, crack-back, role (`:41-117`) | through `AIEngine` | same | yes |
| `heuristics.py` | 456 | Mulligan check, `get_best_target`, `should_block` | through `AIEngine` | | yes |
| `reactive.py` | 501 | Bonuses for instant-speed play: counter, removal, trick, hold-mana | through `AIEngine` (`engine.py:1385-1426`) | | |
| `scoring.py` | 107 | Score breakdown dataclasses | through `AIEngine` | | |
| `strategies/` aggro, control, midrange | 1424 | `evaluate_action`, `plan_attacks`, `plan_blocks`, mulligan threshold; cards are classified by substrings of their rules text (`midrange.py:553-580`) | Midrange only: the server never picks another strategy (`session.py:1643`) | `--ai` flag; `variant_tournament --engine mtg` | yes |
| `strategies/ultra.py` | 721 | Picks a pilot (aggro, control or midrange) from the layer archetype, then adds layer bonuses | `create_ultra_bot` (`session.py:1641`), but see §2 | `mtg_spice_loop.py:201` | `test_ai_games.py:682` (a script, not a pytest test) |
| `layers/` | 1363 | Per-card "strategy layers": card strategy, deck role, matchup guide. Comes from an LLM or from text heuristics (`defaults.py:92-378`) | `session._prepare_ai_layers` (`session.py:357-411`) for hard and ultra | `scripts/precompute_card_strategies.py` | `test_ai_layers_prompts.py` |
| `llm/` | 1687 | Providers: Ollama, OpenAI over HTTP, `claude -p` subprocess. A disk cache, and MTG prompts | session LLM brains (§5) | precompute script | |
| `tracing.py`, `benchmark.py`, `benchmark_scenarios.py`, `strategy_pass.py` | 755 | JSONL decision traces; 10 fixed MTG decision scenarios (`benchmark_scenarios.py:320-353`); a report that also scores decks | never (no recorder is attached in the server) | `ai_strategy_benchmark.py`, `strategy_pass_report.py` | `test_ai_strategy_refinement.py` |
| `research/` | 281 | Scryfall and netdeck context for the precompute script | never | precompute only | |

In all, about 11,050 lines of the core serve one of the ten games. The per-game adapters total about 19,900 lines with no code in common: Hearthstone 2264; Pokemon 5013 in `src/ai/pokemon/`; Yu-Gi-Oh 1019; Cats 914 (plus a 638-line LLM adapter); Clankers 1992 (plus 563); Depths 2132; Finance 2496; Minecraft 908; SCP 517.

### Dead code: no caller in `src`, `scripts` or `tests`, unless marked

- `engine.py:2572-2624` `create_ai_action_handler`, `create_ai_attack_handler`, `create_ai_block_handler`. The attack handler would declare every attacker against `defending_player_id=''` (`:2598-2605`).
- `engine.py` `create_aggro_bot`, `create_midrange_bot`, `create_hard_bot` (`:2514-2542`); `choose_targets` (`:332-396`) with its only helper `_should_target_creature` (`:2306-2323`); `get_mulligan_decision` (`:296-330`; the server uses its own, see §2); `_score_action` (`:1295-1303`); `prepare_for_match_sync` (`:2478-2509`); and the first of two identical `_get_opponent_id` definitions (`:2033` and `:2299`; Python keeps the second).
- `heuristics.py` `should_attack_with_all` (`:85`) and `cast_priority_score` (`:270`). `should_block` (`:120`) is called by tests only.
- `strategies/base.py` `should_counter` (`:213`), with its overrides in `control.py:384` and `ultra.py:596`: nothing calls it. `refine_attack_plan` and `refine_block_plan` (`:100-121`) are no-op hooks that nothing overrides. `matchup_role`, `deck_archetype` and `layer_target_adjustment` (`:69-98`) have no caller.
- `strategies/ultra.py:275-506`: `_score_with_layers`, `evaluate_action_async`, `_build_llm_context`, `_hash_decision` and the decision cache. This is the only code that asks an LLM **during** an MTG game, and nothing calls `evaluate_action_async`. With it, the prose layer fields (`when_to_play`, `targeting_advice`, ...) and `llm/prompts.py` `DECISION_*` (`:187-222`) are dead too. Only the numeric layer fields are read.
- `evaluator.py` `count_blockers` (`:697`); `get_lethal_attackers` (`:656`) is called by tests only.

A latent crash: `engine.py:1464` calls `self._get_mana_value(src)`, which `AIEngine` does not define (only `reactive.py`, `heuristics.py` and the strategies do). It is reached when a graveyard activation (`graveyard:unearth|embalm|eternalize`) has no `mana_cost`. `get_action` would then raise. The tournament wrapper turns that into a PASS (`custom_set_tournament.py:743-744`); the server path re-raises it (`session.py:1321-1332`).

---

## 2. How the server uses bots

**MTG.** These handlers are set in `GameSession.__post_init__` (`src/server/session.py:212-216`).

- **Actions.** `_get_ai_action` uses one `AIEngine(difficulty)` per seat, always with Midrange (`:1616-1656`). Pending choices go to a second engine; ultra choices are made at hard (`:1658-1680`).
- **Combat is not the bot's.** `_get_attacks` declares **every** legal attacker (`:2122-2143`). `_get_blocks` gives the first free blocker to each attacker in list order (`:2145-2165`). These are the combat manager's only handlers (`src/engine/combat.py:703-726`), so they act for both seats. `/action` rejects `DECLARE_ATTACKERS` and `DECLARE_BLOCKERS` (`session.py:1068-1070`). The roughly 600 lines of `plan_attacks` and `plan_blocks` in the strategies run only in `custom_set_tournament.py:746-764`, the benchmark scenarios and the tests.
- **Mulligan.** The session's own land-count rule (`:2167-2214`), not `AIEngine`'s.
- **Layers.** Hard and ultra seats get layers before turn 1 (`:357-411`, from `src/server/modes/mtg.py:31-38`). Hard uses text heuristics. Ultra calls `create_ultra_bot`, which tries Ollama, then OpenAI, then the `claude` CLI (`src/ai/llm/api_provider.py:349-375`), and then generates layers with whichever provider answers. An ultra seat is then detached and played by an external agent (`mtg.py:38`, `session.py:310-332`). So every LLM call made for its layers is wasted. No tournament script calls `prepare_for_match`. The "hard" bot that the tournaments measure has no layers; the "hard" bot that a player meets has heuristic layers.

**What "ultra" means.** In the server, `ultra` is not a bot setting. `create_match` spawns an external agent CLI for the seat (`src/server/routes/match.py:796-822`) for **every** game mode. The agent is `scripts/launch_ultra_agent.sh` (Claude Code, `claude -p` with Bash, Read, Edit, Write, Glob and Grep, `:181-197`) or `launch_codex_agent.sh`. The UI's default model is `claude-opus-4-7` (`frontend/src/pages/Home.tsx:88`) or `gpt-5.3` (`:87`). In the scripts, `ultra` means the in-process heuristic with no injected noise. How each server mode treats an ultra seat:

| Mode | Ultra seat handling | Result |
|---|---|---|
| MTG, Hearthstone, Pokemon, Yu-Gi-Oh, Minecraft | detached from the engine's AI sets (`detach_ultra_from_engine_ai_sets`) | agent plays |
| Depths, Finance, Clankers | adapter skipped for ultra seats (`depths_mode.py:47`, `finance.py:46`, `clankers.py:116`) | agent plays |
| **Cats** | not skipped: `CatsAIAdapter(difficulty="ultra")` (`src/server/modes/cats.py:61-69`), and that constructor raises `ValueError` for anything but easy, medium or hard (`src/ai/cats_adapter.py:79-80`) | a Cats match at Ultra fails in `setup_game` (from reading; not run) |
| **SCP** | ultra mapped to hard and the seat registered as an AI player, never detached (`src/server/modes/scp.py:74-86`); when the human ends a turn, `_run_ai_turn` plays the AI seat in-process (`:191-197`) | the in-process hard heuristic plays the "Claude Ultra" seat while a Claude Code session is spawned and polls for a turn it never gets (from reading; not run) |

**Difficulty in the other games** is noise added to one policy, not a stronger player:

| Game | Levels | What changes with the level |
|---|---|---|
| MTG `AIEngine` | easy, medium, hard, ultra | `mistake_chance` picks the second-best action: 0.25, 0.10, 0.02, 0. `random_factor` is uniform jitter: 0.4, 0.15, 0.05, 0. Easy also drops attackers and blockers at random (`engine.py:36-69, 130, 198-203, 262-268`). The "hard" bot that every MTG balance tournament uses picks the second-best action on about 2% of decisions; that is about 3 deliberate errors in the probe's 8 turns (172 decisions). |
| Hearthstone, Pokemon | easy, medium, hard, ultra | the same scheme (`hearthstone_adapter.py:33-95`, `pokemon/adapter.py:59-150`) |
| Yu-Gi-Oh | easy, medium, hard, ultra | branches on `difficulty in ("hard", "ultra")` |
| Cats, Clankers, Depths, Finance, SCP | easy, medium, hard | Cats raises on others; Clankers asserts; Depths and Finance quietly use medium; SCP validates |
| Minecraft | any string | `difficulty` is stored (`minecraft_adapter.py:254`) and never read: every level plays the same |

**LLM "brains" (MTG bot-vs-bot only).** `brain` can be `openai`, `anthropic` or `ollama` (`session.py:1362-1396`, `src/server/routes/bot_game.py:230-246`). The bot makes one LLM call per own-main-phase priority window ("full": pick an action index) and one yes/no call per off-phase window that has a non-pass action ("interrupt"). Details in §5.

---

## 3. The interface a game's bot must meet today

There is none. Each turn manager defines its own contract, and the ten adapters fall into three shapes.

| Game | What the engine calls | Shape | Legal actions given to the bot? | Bot acts through the human's path? | Bot randomness |
|---|---|---|---|---|---|
| MTG | `get_action(pid, state, legal_actions)`, `make_choice`; combat handlers (server: not the bot) | pick from a list | yes (`priority.get_legal_actions`) | yes (priority system) | global `random` |
| Yu-Gi-Oh | `get_main_phase_action`, `should_enter_battle`, `get_battle_action` (`yugioh_turn.py:256, 295, 1150`) | step callbacks | partly (the bot finds its own options) | the turn manager applies | global `random.shuffle` (`yugioh_adapter.py:155, 832`) |
| Cats | `choose_card(state, ids)`, `choose_pile`, `choose_activations`, `mulligan_decision` (`cats_turn.py:42-55`) | step callbacks | yes (ids) | turn manager applies | global `random.choice` |
| Clankers | `choose_assemble_action`, `choose_attackers`, `choose_blockers`, `choose_refill`, `choose_target`, `mulligan_decision` (`clankers_turn.py:53-58`) | step callbacks | no | turn manager applies | none seen |
| Depths | `choose_maneuver_action`, `choose_attackers`, `choose_detections`, `choose_interceptors`, `mulligan_decision` | step callbacks returning typed actions (`depths_adapter.py:205-259`) | no | turn manager applies | `random.Random()`, unseeded unless passed (`:695`) |
| Finance | `choose_play_action`, `choose_response_action`, `choose_attackers`, `choose_blockers`, `choose_discard`, `mulligan_decision` | step callbacks | no | turn manager applies | `random.Random()`, unseeded unless passed (`finance_adapter.py:935`) |
| Hearthstone | `async take_turn(pid, state, game)` (`hearthstone_turn.py:719`) | whole turn | no | **no**: the bot has its own card-play code (`hearthstone_adapter.py:701-780`, which deducts mana and emits `ZONE_CHANGE` itself). The human path is `HearthstoneTurnManager._execute_human_card_play` (`hearthstone_turn.py:330`); the offline referee has a third copy (`hearthstone_legal_actions.py:343`) | global `random` |
| Pokemon | `async take_turn` plus `make_choice`, `choose_setup_active`, `choose_promote`, ... | whole turn | no | yes (turn-manager verbs, `pokemon/adapter.py:908-1774`) | global `random` |
| Minecraft | `async take_turn`, `choose_blockers` | whole turn | no | yes (`mc.avatar_attack`, `mc.mine_biome`, ...) | global `random` |
| SCP | `async take_turn` (one adapter per faction behind `DispatchSCPAIAdapter`) | whole turn | no | yes (`scp.play_card`, `scp.contain`, ...) | none in the adapter; the engine uses global `random` and `state` rng |

Four games also have a hidden-information-safe legal-action module: `src/engine/{mtg,hearthstone,pokemon,yugioh}_legal_actions.py`, with `legal_*_actions`, `visible_*_packet` and `validate_*_action`; Hearthstone also has `apply_hearthstone_action`. Their only users are the offline "Codex referee" scripts (`scripts/play/*_codex_match.py`), `diagnose_card_fire.py`, and tests. No bot and no server path uses them. The referees copy state with `cloudpickle` (`hearthstone_codex_match.py:38-42`; not in `requirements-server.txt`). The MTG referee runs its own turn structure and has no combat step: it jumps straight to the main phase (`mtg_codex_match.py:186-215`), and the file never mentions attack or block apart from an unused import. A second rules path is how a bot comes to play a different game from the human.

---

## 4. How bots are measured today

Every game has its own runner, game loop and outcome rule. There is no common harness, no fixed seed set, and no paired-duplicate format: the same shuffles with the seats swapped.

| Runner | Game | Caps | Outcome rule | Seeding |
|---|---|---|---|---|
| `custom_set_tournament.play_one_game` (`:677-830`): used by `custom_set_tournament`, `deck_tournament`, `variant_tournament --engine mtg`, `regression_check`, `capability_test`, `mtg_spice_loop` | MTG | wall clock 7.0 s per game, 1.5 s per turn, SIGALRM 8 s; `max_turns` 14 (deck runner) or 20 (CLI) (`deck_tournament.py:198-218`, `custom_set_tournament.py:1550-1555`) | a wall or turn timeout is `error:"timeout"` and is **dropped** from win rates (`:1377-1380`). Reaching `max_turns` is a **draw**: there is no life tie-break (`:792`) | opt-in `--seed`, game i gets `seed+i` (`:1288-1294`), so adding a deck re-seeds every game. The parallel path never passes a seed (`:861-882`). The comment at `:713-722` says "src/ai uses no `random`", which is false (§6) |
| `variant_tournament` (`:833-913`) | MC, MTG, Pokemon, HS, Yu-Gi-Oh | MTG run uses the 7 s and 1.5 s defaults with no flag to change them (`:143-158`) | per engine | one global `random.seed` (`:1078-1079`) |
| `meta_tournament` | HS, at ultra | 50 turns | timeout: higher life+armor wins (`:330-340`) | none |
| `cats_tournament` | Cats | — | ties counted | per game `seed_offset + 1000*i + 7`; seats balanced; `--trials` reports spread (`:273, 347-360`) |
| `clankers_tournament`, `clankers_candidate_tournament` | Clankers | — | ties counted | `seed_base + (hash((a, b)) & 0xFFFF)` (`clankers_tournament.py:347`, `clankers_candidate_tournament.py:249`). String hashing changes per process, so `--seed-base 42` gives different games on every run: two runs printed 12058 and 44648 for the same pair |
| `finance_tournament` | Finance | 60 turns (`:56`) | timeout: higher life wins, and **equal life goes to the second seat** (`:236-249`) | none; the adapter's `random.Random()` is unseeded |
| `scp_tournament` | SCP | 200 turns | win reasons recorded | global `random.seed(seed)` plus `rng=random.Random(seed)` per game (`:35-46`) |
| `mc_deck_tournament` | Minecraft | 30 turns | — | none |
| `scripts/new_set/_adapters/depths_tournament_adapter.py` | Depths | 60 turns | — | — |

The project's own notes on noise:

- The 7 s and 1.5 s caps "silently capped ~1/3 of games at ~turn 6" and over-credited aggro. The fix is to pass `--hard-timeout 90 --wall-deadline 60 --per-turn-timeout 8`; the defaults are unchanged (memory note `reference_deck_tournament_reliability.md`; docstring at `custom_set_tournament.py:1209-1216`).
- At 16 games per pair, unchanged decks swung ±18-19 points between identical runs, against a binomial SE of about 5 points. Hence the rule: "only trust deltas ≥~15 points".
- That note says the turn-14 cap gives a "real winner-by-life". In the code it gives a draw (`:792`).

Two mechanisms behind the spread, both readable in the code:

- **Wall-clock caps.** Whether a game finishes depends on machine load, so the same seed gives different results on a busy machine. This machine is busy now.
- **One shared RNG stream.** The bots draw from the global `random` that also shuffles libraries (`src/engine/game.py:999, 1342`), so a change to the bot moves later shuffles (§6).

`regression_check.py` runs 3 games per pair (`:312`) with thresholds of 0.25 per matchup and 0.15 in total (`:330, 336`), on the default caps and with no per-game seed (`:151-155`). That threshold sits inside the spread the notes report.

Fixed-decision checks exist for four games: MTG (10 scenarios, `benchmark_scenarios.py`, plus `test_ai_strategy_refinement.py`), Hearthstone (12, `test_hearthstone_strategy_iteration.py`), Pokemon (10) and Yu-Gi-Oh (18). These test single decisions and are cheap and deterministic. The other six games have only smoke and self-play tests (for example `test_scp_selfplay.py`, 3 tests).

---

## 5. Every place a language model is called

Prices below are first-party API list prices per million tokens (input / output), from the `claude-api` reference cached 2026-11-03: Haiku 5.5 $0.10 / $0.50, Haiku 4.5 $1 / $5, Opus 4.7 $5 / $25. The project reaches Claude through `claude -p` on OAuth subscription credentials, so today's cost is subscription quota and seconds, not dollars. The dollar figures are what the same tokens would cost on the API.

| Where | When | Provider and model | Cost per decision | Cache |
|---|---|---|---|---|
| Session LLM brains, MTG (`session.py:1753-1893`) | every own-main-phase priority window, plus a yes/no gate per off-phase window with a non-pass action | `openai` defaults to `gpt-4o-mini`; `anthropic` is `claude -p` with model `""`, which is **the CLI's default model, not Haiku** (`src/ai/llm/config.py:53-66`, `api_provider.py:223-227`); `ollama` defaults to `qwen2.5:3b` | prompt: hand up to 14 cards, two boards up to 16 permanents, each legal action with up to 180 characters of rules text. A guess: 1-3k tokens. A `claude -p` call starts a whole Claude Code process with its own system prompt and tools; the guess is tens of seconds of overhead per game step | per session, per player, in memory, keyed by sha256 of the exact prompt, cleared at 512 entries (`:1780-1797`) |
| Ultra seats, all ten modes (`match.py:840-935`, `launch_ultra_agent.sh`) | one agent per AI seat for the whole game; it polls REST and re-reads its brief, strategy doc and scratchpad before each action (`launch_ultra_agent.sh:94-120`) | Claude Code, UI default `claude-opus-4-7`, or Codex, UI default `gpt-5.3` | a guess: tens of thousands of input tokens per action. At Opus 4.7 list price that is cents per action and dollars per game | none; the agent's notes file |
| Layer generation (`layers/generator.py:582-650`) | match start, per AI seat at ultra (also wasted on detached seats, §2); scripts never | `get_provider`: Ollama, then OpenAI, then `claude -p` (`api_provider.py:349-375`) | 2 deck analyses + 1 matchup + 3 calls per unique card name, run in sequence: about 66 calls for a 21-name deck. This is per match, not per decision | disk under `~/.hyperdraft/llm_cache`: card strategy 365 days, deck role 12 h, matchup 6 h (`llm/cache.py:37-51`) |
| `scripts/precompute_card_strategies.py` | offline, per card | any provider via `--provider/--model` | one call per card | same disk cache |
| `CatsLLMAdapter`, `ClankersLLMAdapter` | offline scripts only (`cats_llm_demo`, `cats_llm_tournament`, `clankers_llm_tournament`) | each has its own inlined copy of a `claude -p` shell, `--model haiku` (`cats_llm_adapter.py:43-52`, `clankers_llm_adapter.py:42-48`), because "that module's WIP state diverges" | their own docstring: about 3-8 s per call and 30+ calls per Cats game (`cats_llm_adapter.py:15-17`). At Haiku 5.5 list price a 2k-in, 100-out call is about $0.00025, but each `claude -p` call also carries the Claude Code harness | none; falls back to the heuristic adapter on error |
| `UltraStrategy.evaluate_action_async` | never (dead, §1) | — | — | — |
| Also, not bot decisions | deck building (`src/server/services/llm_deckbuilder.py`, Ollama), crash repair (`src/server/auto_repair.py`, `claude -p`), `/ultra-loop` training (`src/server/routes/admin.py:119`) | | | |

Nothing anywhere calls Haiku through the API. Nothing caches by game situation; the session cache keys on the exact prompt text.

---

## 6. Randomness

- **Two RNGs in the engine.** Per-state `_get_rng(state)` is seeded from `state.rng_seed` (`src/engine/turn_state.py:125-132`). The global `random` module is used for library shuffles (`game.py:999, 1342`) and in Pokemon turn, combat and status, the Yu-Gi-Oh turn, SCP, Finance turn, Depths turn, land search and replacements: 12 engine files.
- **Bots draw from the same global stream.** `AIEngine` (`engine.py:130, 199, 266, 380, 543, 1324`), Hearthstone, Pokemon, Yu-Gi-Oh, Cats and Minecraft all use it. A bot change therefore moves every later random event in the game, and paired before/after runs drift apart after the first mid-game shuffle.
- **Depths and Finance seed themselves.** Their bots create `random.Random()` from OS entropy unless the caller passes `rng`. No tournament script passes one.
- **Copies.** A `cloudpickle` copy carries `state._rng` with it. The global stream cannot be copied per game, so no search over copies can be reproducible while the global `random` is in play.

---

## 7. What a shared bot core for ten games on one engine should be

One package, `src/ai/core/`, owns what does not depend on the game. Each game supplies a small port and its game knowledge.

### 7.1 The game port: one interface for every game

```python
class GamePort(Protocol):
    def decision(self, game) -> Decision | None   # whose turn to decide and what kind (main, target, block, pile, mulligan); None when the game is over
    def legal(self, game, d: Decision) -> list[Action]  # Action: frozen, hashable, JSON-able; stable id + label
    def apply(self, game, d: Decision, a: Action) -> list[Event]  # THE SAME function the server's /action path calls
    def view(self, game, seat: str) -> View          # what that seat may see (the visible_*_packet / scp.public_board shape)
    def copy(self, game) -> Game                     # coherent copy (closures re-bound); see 7.2
    def outcome(self, game) -> Outcome | None        # winner, reason, turn count
```

- `apply` must be the human path. That deletes the Hearthstone bot's own card-play code and the referees' parallel turn structure, so a bot cannot play by different rules from the player. The four `*_legal_actions.py` modules are the starting shape.
- The callback-driven turn managers (all ten today) have to expose decision points instead of calling the bot. Cats, Clankers and SCP are already transactional in the server (one action per `/action`), so they are the cheapest to convert. MTG's priority loop is close.

### 7.2 State copy

- `deepcopy(state)` must not be used for lookahead: it leaves every interceptor closure pointing at the original objects (probe). The Depths and Finance adapters deep-copy state in `_simulate_action` (`depths_adapter.py:1856`, `finance_adapter.py:1399-1407`), which is safe only while their simulation never fires an interceptor.
- A whole-`Game` `cloudpickle` round trip is coherent and costs 8-9 ms at MTG turn 8 (120 objects). At that price, about 100 copies fit in one second of thinking. Enough for flat Monte Carlo over one turn; not enough for deep tree search.
- The port's `copy` starts as cloudpickle (add it to `requirements-server.txt`), has a test that closures point into the copy, and is timed per game. Write a structural copy only if a game's search needs more copies than that.

### 7.3 Clock

- A `Clock` object passed into every decision. It counts simulations or nodes in measurement runs (deterministic) and milliseconds in the server.
- No wall-clock cap decides a measured game. Games end on a turn cap and a decision cap, and an error is reported as an error, never dropped.

### 7.4 Seedable randomness

- The game RNG lives on the state: every global `random` call in `src/engine` moves to `_get_rng(state)`.
- Each bot gets its own `random.Random` from its constructor and never touches the global module.
- A game's seed is a stable function of the run seed, the matchup and the game index, for example `zlib.crc32`, never `hash()`, so adding a deck does not re-seed the others.

### 7.5 One evaluation harness

`src/ai/core/bench.py` and a single CLI:

- **Inputs:** a registry entry per game (`build_match(seed, deck_a, deck_b, bot_a, bot_b) -> Game`, and the port), a fixed list of seeds, decks, and bots.
- **Duplicate pairing:** each seed is played twice, seats swapped, with identical shuffles. The reported number is the paired win rate with a bootstrap interval over seed pairs. This removes the seat and deal luck that the ±18-point spread comes from.
- **Modes:** bot A against bot B on fixed decks (judges a bot change); deck against deck with a fixed bot (judges balance). It emits the `{set_summary, matchup, card_scores}` shape that `scripts/new_set/balance_loop.py` already reads.
- **Outcome classes:** win, loss, draw at the turn cap, error. Each is counted and shown.
- **Determinism check:** the same seed run twice must give byte-identical event logs. This is the harness's first test.
- **Process pool:** per-game seeds do not depend on worker order.
- The ten bespoke loops (`play_one_game`, `variant_tournament`'s five runners, `meta_`, `finance_`, `clankers_`, `cats_`, `scp_`, `mc_deck_`, the Depths adapter) are migrated onto it and deleted.

### 7.6 Shared policies on top of the port

- A greedy one-step policy and a determinized Monte Carlo policy: sample the hidden cards consistent with `view`, simulate with the per-game evaluator and priors, pick by mean value. Both are generic and take the `Clock` and the RNG.
- The difficulty ladder becomes search budget (simulations), not injected mistakes.

### 7.7 What stays per game

- The port: decision points, legal actions, the shared apply, view, outcome.
- The state evaluator: `BoardEvaluator` for MTG; the Pokemon scoring, Finance `_eval_state`, Depths forecast and so on for the rest.
- A hidden-information sampler (what the opponent's hand and deck can hold).
- Move priors and macro-actions: a whole Hearthstone or Pokemon turn as an action sequence; MTG attack and block as one joint action; a trick in Cats.
- Opening and mulligan rules.
- Deck plans: Yu-Gi-Oh `AI_STRATEGY` dicts, Pokemon energy plans, SCP rez and break policies.
- Where, if anywhere, Haiku is asked.

### 7.8 One LLM client

- One module calls Claude Haiku through the Anthropic SDK: no `claude -p` subprocess, no CLI default model.
- Off by default. Every bot must play without it.
- The cache key is the decision kind plus a situation key the game defines (for example a hash of a card's text, for "read this new card into features"). Calls are capped per game, a timeout falls back to the heuristic, and every call is logged with its token count.
- It replaces `ClaudeCodeProvider` and the two inlined `_ClaudeCodeShell` copies. The Ollama and OpenAI providers go once the MTG LLM brains that use them are retired.
- The best use per game is likely offline: per-card features computed once and stored. A guess, to be tested with the harness.

---

## 8. Units of work, smallest first

Each unit ends in a state that can be checked on its own. "Verify" names the check. None runs a tournament on this shared machine until the harness exists.

1. **Delete dead MTG-core code** (§1 list). Verify: `grep` finds no callers; `tests/test_ai.py`, `test_ai_strategy_refinement.py` and `test_targeting_integration.py` pass; the 10 fixed scenarios give the same results.
2. **Fix `engine.py:1464`** (`self._get_mana_value` does not exist). Add a regression test: score a graveyard-activation `LegalAction` that has no `mana_cost`.
3. **Stable Clankers seeds**: replace `hash((a, b))` with `zlib.crc32` in both scripts. Verify: two runs with the same `--seed-base` match.
4. **Cats at Ultra**: skip ultra seats in `src/server/modes/cats.py` the way Depths, Finance and Clankers do. Add a regression test: create a Cats human-vs-bot match at ultra and run `setup_game`.
5. **SCP at Ultra**: either detach the ultra seat and route its turn through `/action`, or refuse Ultra for SCP before spawning an agent. Add a regression test: an ultra SCP seat is not run by `_run_ai_turn`.
6. **Stop wasted layer calls**: skip `_prepare_ai_layers` for externally driven seats. Verify: a test with a stub provider sees zero calls for an ultra seat.
7. **Per-bot RNG**: give every adapter and `AIEngine` an `rng` constructor argument and remove global `random` from `src/ai`. Verify: per game, two seeded self-play games give identical event logs (one short probe per game).
8. **Per-state game RNG**: move the 12 engine files off global `random` onto `_get_rng(state)`. Verify: as in unit 7, now with the global `random` deliberately perturbed between the runs.
9. **Harness v0** (`src/ai/core/bench.py`) for MTG and Cats: turn and decision caps, duplicate pairing, outcome classes, bootstrap interval, a stable seed function, `balance_loop` JSON. Verify: a mirror match on duplicate seeds reports 50% inside its interval; the same run twice gives identical output.
10. **Harness: the other eight games**, one unit each. Delete each bespoke loop once its callers have moved. Verify per game: the determinism check, then one short baseline run that measures that game's paired spread and records the number of seed pairs needed for a ±5-point interval.
11. **Route the MTG server bot's combat** to `AIEngine.get_attack_declarations` and `get_block_declarations` for AI seats. Human declarations belong to the MTG game note. Verify: a server-level test where the bot holds back a creature that would die for nothing.
12. **Port v0 for Hearthstone** (legal actions and apply already exist). The bot acts only through `apply`; delete `HearthstoneAIAdapter._execute_card_play`. Verify: for a fixed set of cards, a bot-played card and a human-played card produce the same events.
13. **`copy_game` with cloudpickle**: add it to `requirements-server.txt`, plus the closure test from the probe. Time it per game at turns 4, 8 and 12.
14. **Determinized Monte Carlo policy** in `core`, first on Hearthstone, using the current evaluator and priors. Verify: on the harness, a paired win rate against the current hard bot at a fixed simulation budget, above the noise from unit 10.
15. **Ports for Pokemon, Yu-Gi-Oh, MTG, then the transactional games** (Cats, Clankers, SCP), then Depths, Finance and Minecraft. One unit per game, each with the same three checks as units 12 to 14.
16. **Difficulty as budget**: map easy, medium and hard to simulation budgets and delete `mistake_chance` and `random_factor`. Verify: the harness shows a monotone ladder per game.
17. **One Haiku client** (SDK, off by default, cached, capped). Replace `ClaudeCodeProvider` and the two inlined shells; delete the Ollama and OpenAI providers once no caller remains. Verify: unit tests with a stub; with it on, one game logs its calls and their cost.
