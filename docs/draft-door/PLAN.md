# Draft door: the plan

Written 2026-12-12 by the architect seat on branch `hd-bots` (base `c86569bdf`), and revised the same day after two critics (a bot critic and a teardown-and-player critic). §8 lists every change the critics caused and the points held against them. Wave 1 is final: one brief per unit in `wave-1/<unit>.md`. Nothing under `src`, `tests`, `scripts` or `frontend` was changed.

## Goal

The owner asked for the ten Draft-door games (mtg, hearthstone, pokemon, yugioh, cats, clankers, depths, finance, minecraft, scp) to be updated: a good non-LLM bot per game, built on how the game is played well, with Claude Haiku only where a decision truly needs a model; bad code torn out and dead code deleted; the breaks a player meets fixed; far less text on screen, with flavor only on a right-click; what happens in a game made clear; and per game a wiki and a two-screen introduction. This file is the plan the building runs follow. It decides; where it weighed an option it says what lost and why.

## What this plan rests on

All 26 notes in this folder were read whole: the ten `games/<game>.md` reader's notes, the ten `games/<game>.play.md` player's notes (every seat returned, `scp.play.md` included), `ai-core.md`, `dead-code.md`, `tests.md` and `research/{search,rule-bots,cheap-model}.md`. A reference such as `cats.md §7.1` means unit 1 of section 7 of that note; the builder reads it for detail, and this plan overrides it where they differ.

One probe was run, because the notes disagreed on whether this engine can be forked for search. `scratchpad/hd/architect/probe_pickle_fork.py` (full path in the return) played one Hearthstone game, Mage against Warrior with hard bots, for 10 turns, then round-tripped the whole `Game` through `cloudpickle`:

- Round trip: 5.1, 5.3, 5.5, 5.7 and 12.4 ms over 5 runs, 141 KB, at 67 objects and 68 interceptors (load average 69).
- Interceptor closure cells in the copy: 0 point at the original game, 44 point at the copy. A `deepcopy` of the same kind of state leaves 24 to 42 cells pointing at the original (`search.md §4`, `rule-bots.md §10`).
- The copy was stepped 2 turns. The original's digest (life, zone sizes, every object's zone and damage, interceptor and log counts) did not change.

With `ai-core.md`'s MTG probe (8 to 9 ms, coherent), this settles that a whole-`Game` cloudpickle round trip is a correct fork in two of the ten engines. The other eight are checked by test in their port units (§1.3).

Probes run for the revision (full paths in the return):

- The bot critic's `critic-bot/probe_fork_leak.py`: a cloudpickle fork of a seeded MTG game holds the same top-5 library cards for both seats and the same next 3 draws of `state._rng` as the original. A fork of the true game carries the hidden future (fixed by §1.4's redeal).
- The bot critic's `critic-bot/probe_mtg_fork.py`: a `Game` attached to a server `GameSession` with a pending action future fails to pickle (`TypeError: cannot pickle '_contextvars.Context' object`); with the future, event and callbacks unset it forks in 4.8 ms but carries the session with it. The fork must cut at the `Game` (§1.3).
- The bot critic's `critic-bot/probe_hs_beam.py`: the §1.4 beam finished one Hearthstone turn in 96 to 217 nodes at beam 8 to 16, 6.3 to 6.7 ms per node (pickle dump 2.7 ms and load 1.7 ms of it), 0.6 to 1.4 s per turn.
- Mine, `architect/rev_probe_replay.py`: one seeded Hearthstone game (Mage against Warrior, hard bots, global `random` seeded, 12 turns) run four times, under `PYTHONHASHSEED` 1 and 2, with ids from `uuid4` as shipped and with `uuid4` patched to a counter. The per-turn digests of life, armor, card names per zone in order and event types were identical in all four runs. In this engine, id values and string hashing do not change play, so a digest with ids left out or renumbered by first appearance is a sound replay check (§1.10, §2.1). The other engines are checked by their own replay tests.

## Decisions at a glance

1. One bot core, `src/ai/core/`, used by all ten games. Each game supplies a port (decision points, legal actions, apply, view, outcome), an evaluation, a hidden-card sampler and, where blocks exist, a pure combat model. The core supplies the fork, seeds, a turn planner with a lethal pass, determinization and the ladder harness.
2. The fork is a whole-`Game` cloudpickle round trip that cuts every server attachment, checked per game by a closure and divergence test. `deepcopy` is never used for lookahead. The planner never searches a fork of the true game: every fork it uses is re-dealt from the bot's own view (opponent hand, face-down cards, the order of both libraries, the state RNG), so no bot can see the hidden future.
3. Decisions are budgeted in nodes, not seconds, and the node count covers every world. Hard is the strongest bot; Regular is the same bot with a smaller budget. The difficulty selector becomes Regular and Hard (the owner's standing word: tune on Hard, Regular derived, one selector).
4. No live model call at launch in any game. Haiku (`claude-haiku-5-5`) drafts per-card hints offline. A live call is added only for a named decision kind that clears a paired test.
5. A new bot replaces the old one when, over at least 200 seed pairs (400 games) with seats swapped and shuffles identical, it wins at least 60% with a 95% interval whose lower bound is at least 55%, is not significantly worse on any served deck (a Holm-corrected one-sided test), passes every blunder position from its game's play note, and makes zero errors.
6. Cats is the model game, as the owner named it. It is rewritten as a pure data core and is the first game to ship the whole slice: bot, legible board, flavor on right-click, wiki and introduction.
7. Clankers is also rewritten as a rules-as-data core. The other eight engines are fixed in place behind one legal-actions and apply function each.
8. Every player-facing rule (text budget, legibility, intro, wiki) is built once as shared code and checked by one shared test, not per game by hand.
9. Deletions come first and are proved by an unchanged suite. Played code with no test gets a test before it is touched. A deletion also moves or retires every caller outside `src`: the "Watch Claude play" spectator, the launchers, and the repo's skills in `.claude/commands/` (§2.6).
10. Shared files are split by game in wave 1, so that later waves run one unit per game side by side without two units touching one file.

---

## 1. The bot

### 1.1 What was weighed

- **Rule bots only** (today's ten adapters, WindBot, the Game Boy Pokémon AI). Rejected as the target. Every play note lists blunders a first-time player exploited, and the strongest rule bots carry the most per-card code (`rule-bots.md` points 3 and 8). They stay as the rollout policy and the Regular floor where they are cheap.
- **Search on the real engine** (the Hearthstone competition winners, Forge's flat Monte Carlo layer, RyuuPlay). Chosen. It needs almost no per-card work, because the engine already applies every card (`rule-bots.md §9`). It needs a correct fork, which the probe above provides.
- **Search on hand-written abstract models only** (`mtg.md §4`'s proposal). Rejected for whole turns: it duplicates every card's rules a second time. Kept for combat, where the decision is wide (attack subsets times block assignments) and the rules are small enough to model exactly and check against the engine.
- **ISMCTS or deep RL.** Rejected. ISMCTS pays only where hidden information decides the game and only with seconds per move; RL needs GPU-days (`search.md` bottom line 5). Determinization with 4 to 16 deals is enough (`search.md §1.1`).
- **A model choosing moves.** Rejected for play (`cheap-model.md` §1.2, `rule-bots.md` point 10, all ten game notes).

### 1.2 Package layout

`src/ai/core/` (game-independent):

| File | What it holds |
|---|---|
| `port.py` | `GamePort` protocol and the frozen types `Decision`, `Action`, `Result`, `View`, `Outcome` |
| `fork.py` | `fork(game) -> Game` (cloudpickle round trip that cuts server attachments; `CardDefinition`s shared by `persistent_id` once each game's cards are proved immutable); `fork_for_seat(game, seat, port, rng) -> Game` (a fork, then `port.redeal`, the only fork the planner may call); `redeal_pools(game, seat, rng, pools, pinned)` (the shared helper ports call); `closure_census`; `state_digest` (id-free: object, player and zone ids are renumbered by first appearance) |
| `seeds.py` | `seed_for(run_seed, matchup, index)` by `zlib.crc32`; `bot_rng(seed)`; nothing calls the global `random` |
| `budget.py` | `Budget(search_nodes, beam, worlds, replay_lines, wall_ceiling_s)`; the Regular and Hard presets (§1.4) |
| `planner.py` | `plan_turn` and `choose` (§1.4) |
| `determinize.py` | `sample_world(view, known_lists, rng)`: deals the unseen cards from each seat's known decklist minus the cards seen |
| `evaluate.py` | `LinearEval(features, weights)`; weights load from JSON |
| `bench.py` and `scripts/ladder.py` | the ladder harness (§1.10) |
| `llm.py` | built only in unit H-1 (§1.9) |

`src/ai/<game>/` (one package per game; the old `src/ai/<game>_adapter.py` files are deleted when the game's bot swaps):

| File | What it holds |
|---|---|
| `port.py` | the game's `GamePort` |
| `features.py`, `weights.json` | evaluation features and tuned weights, one weight set per deck plan where the note names plans |
| `combat.py` | pure combat model and solver (MTG, Clankers, Finance, Depths, Minecraft) |
| `plans.py` | candidate generators and scripted lines the search cannot see (named per game in §1.7) |
| `bot.py` | `Bot(seat, difficulty, rng)` with `decide(game, decision) -> Action` |
| `registry.py` | `build_match(seed, deck_a, deck_b, bot_a, bot_b) -> Game` for the ladder |
| `hints.json` | per-card hints, where the game has them (§1.8) |

Tests live in `tests/ai/core/` and `tests/ai/<game>/`.

### 1.3 The interface each game supplies

```python
class GamePort(Protocol):
    def decision(self, game) -> Decision | None        # whose decision and its kind; None when the game is over
    def legal(self, game, d: Decision) -> list[Action]  # every legal action, plus disabled ones with a reason
    def apply(self, game, a: Action) -> Result          # Result(ok, reason, events); THE function the server's action path calls
    def view(self, game, seat: str) -> View             # what that seat may see; the bot reads only this
    def outcome(self, game) -> Outcome | None           # winner, cause, turn count
    def known_lists(self, game) -> dict[str, list[str]] # each seat's public decklist
    def redeal(self, fork, seat: str, rng) -> None      # re-deal, in place, everything hidden from `seat`
```

- `redeal` re-deals every zone hidden from `seat`: the opponent's hand and library pooled and dealt back at their sizes, face-down cards (Yu-Gi-Oh sets, SCP installs and layers, Pokémon Prizes, Hearthstone secrets), the order of the seat's own library, and cards the view has not pinned (a revealed card stays where it is). It reseeds `state._rng` and any per-game RNG from `rng`. It is canonical: the result depends only on the seat's view and `rng`, never on the true order (pooled cards are sorted by name before the shuffle). Games on the shared `Game` engine call the core's `redeal_pools`; the others write their own.

- `Action` is frozen, hashable and JSON-able, with a stable id and a short label. Targets, modes, placements and X are fields of the action, never a later prompt the bot cannot see.
- `apply` is synchronous and is the only rules path. The server's `/action` handler, the bot and the tests all call it. This deletes the second and third play paths the notes found (Hearthstone's bot card-play code, the Pokémon and Yu-Gi-Oh referees' apply loops, the MTG referee's turn structure).
- `legal` returns disabled actions with their reason. The client reads the same list for highlights and refusal text (§3.3).
- Kinds of decision: `main` (own turn), `attack`, `block`, `respond`, `target`, `choice` (modal, pile, discard, promote), `rez`/`break` (SCP), `mulligan`.
- The fork is the core's, not the port's. It cuts at the `Game`: the server binds session methods as the game's handlers, so a plain pickle drags in the `GameSession` and fails on its pending future (bot critic's probe). The fork's pickler maps every server attachment (the session, asyncio futures and events, socket objects, callbacks bound to them) to `None` in the copy; the planner never runs a turn manager's loop, only `port.apply`.
- Each port unit adds one test, `tests/ai/<game>/test_fork.py`: after 8 seeded turns the fork has no closure cell pointing at the original; stepping the fork two turns leaves the original's `state_digest` unchanged; a fork of a game held by a live server session with a pending human action succeeds and holds no reference to the session; and the round-trip time is recorded at turns 4, 8 and 12. The same unit adds `tests/ai/<game>/test_redeal.py`: over 50 redeals, the fork's top 5 cards of each library and its next 3 RNG draws match the true game's no more often than chance; two true states with the same view and the same `rng` give the same redealt `state_digest`. A game whose fork fails, or costs more than 15 ms at turn 8 on the reference machine, gets a game-specific `fork` before its bot unit starts.
- The callback-driven turn managers expose decision points instead of calling the bot. The server modes for Cats, Clankers and SCP are already transactional; MTG's priority loop is close; the async whole-turn managers (Hearthstone, Pokémon, Minecraft, SCP) are cut into decisions in their port units.

### 1.4 The search

`planner.plan_turn(game, seat, port, eval, budget, rng)` runs on a `main` decision:

0. **Worlds.** The planner deals `budget.worlds` worlds with `fork_for_seat`, each from its own seed drawn from the bot's `rng`. World 1 is the search world. No fork of the true game is ever searched, with one world or many.
1. **Lethal pass.** In the search world, a depth-first search over own-turn actions, at most `budget.search_nodes // 4` nodes, that stops at the first line whose end state has `outcome.winner == seat`. A found line is replayed in every other world; it is played only if it wins in all of them (a kill that needs a lucky draw is not lethal). A win scores +∞ and a loss −∞ everywhere, so lethal also falls out of the main search.
2. **Beam over the turn, in the search world.** Children are the legal actions, ordered by a per-game cheap prior (default: the evaluation after one apply). States are merged by `state_digest`. A line ends at end-of-turn. The beam keeps `budget.beam` lines per depth until `budget.search_nodes` forks are spent.
3. **Replay in the other worlds.** The best `budget.replay_lines` complete lines are replayed in each other world: one fork of that world per line, then the line's actions applied in order (1 fork plus L applies: about 9 ms for a 5-action Hearthstone line, against about 32 ms if each step were forked; our arithmetic from the bot critic's per-step timings, fork 4.5 ms and apply, legal and evaluation about 0.9 ms). An action that is not legal in a world ends that replay; the state reached is scored.
4. **Score.** A line's score is its mean over worlds of `eval(end_state, seat) − threat(end_state, seat)`. `threat` is the game's estimate of the opponent's best reply next turn from its visible board plus the world's hand (named per game in §1.7). No search of the opponent's turn beyond that.
5. **Execute and re-plan.** The bot plays the chosen line up to and including its first chance action (a draw, a search, a coin flip, a random target, a reveal), then re-plans from the new true position with fresh worlds. A line with no chance action is played whole. Re-plans in the same turn share a per-turn cap of twice the plan budget; a re-plan gets what is left, and never less than the Regular plan.

`planner.choose(game, decision, ...)` answers every other kind: an exact small enumeration where the game supplies a solver (blocks, rez, pile), otherwise one fork per legal option in each world, scored by the evaluation's mean.

Leaf scoring may be a rollout instead of the evaluation for games whose forward model is a pure core (Cats; Clankers after its rewrite): `n` playouts to game end with the Regular policy. This is the Cats Hard bot (§1.7).

**Budgets** (presets in `budget.py`; each port unit may change them from its measured fork cost, and records the change):

| Preset | Search nodes (search world) | Beam | Worlds (search world included) | Lines replayed | Forks per plan, all worlds | Estimated time per plan | Server wall ceiling |
|---|---|---|---|---|---|---|---|
| Regular | 96 | 8 | 4 | 3 | 96 + 3 × 3 = 105 | about 0.7 s | 1 s per plan |
| Hard | 256 | 16 | 8 | 6 | 256 + 6 × 7 = 298 | about 2.1 s | 3 s per plan |

The node count is the whole plan's, across every world: the search spends `search_nodes` in world 1 and each replay costs one fork plus its applies. The estimates are ours, from the bot critic's Hearthstone measurements (6.5 ms per searched node, about 9 ms per 5-action replay; one Hearthstone turn needed 96 to 217 searched nodes, so 256 holds a whole turn). The time targets on the reference machine (§6, ask 9): a whole Hard bot turn under 3 s at p95, re-plans included, and any other Hard decision (block, target, choice) under 1 s at p95. Cats' Hard bot is the exception, at 50 ms per decision on its pure core. Measured runs use node budgets only, so they are deterministic. The wall ceiling applies only in the server, where it returns the best line found so far.

### 1.5 The evaluation

A linear sum of per-game features, with the weights in `weights.json`. The feature lists are in each game note's §4 and are adopted as written: race clocks (turns to kill for each side) in every combat game, life with a steeper weight near zero, effective board value, cards in hand, resources and income, plus the game's own terms (Prize difference; Beds standing and layers before them; Containment, Liberation, Breach, collapse and burnout margins; Leverage ticks; deck-out risk). Weights are first set by hand from the note, then fitted offline from positions, not from game counts: a logistic regression of each game's final result on the features of every position in paired self-play on the ladder's training seeds (Texel-style tuning; every game yields dozens of positions instead of one bit), never on the replacement seeds. One ladder run of 200 pairs then confirms the fitted set against the hand set. Coordinate search over game results is not used: at the worst case it needs about 1,100 games per candidate to separate a 3-point change at 2 standard errors (bot critic's `ladder_math.out`), which at 1 to 3 CPU-hours per 400 games is days per weight. A tuning run writes the seed list, the positions' count and the fit next to the weights.

### 1.6 Lethal and combat

- **Lethal** is the planner's first pass (§1.4.1) in every game.
- **Combat with blocks** (MTG, Clankers, Finance, Depths, Minecraft) is a pure function in `src/ai/<game>/combat.py` over a small snapshot of the combat (attackers, blockers, effective stats, keywords, marked damage, parts and layers). It has two parts:
  - a block solver that enumerates assignments of up to 6 attackers and 6 blockers with dominated blocks pruned, and blocks to kill, to stop lethal, or where the evaluation gains; never a chump while out of lethal range;
  - an attack chooser that tries each attacker subset (at most 2^8), gets the defender's best blocks from the solver, then scores the crack-back into the untapped units left.

  Each model has a differential test: on at least 200 seeded positions its result equals the engine's combat resolution. The engine stays the authority; the model only ranks choices.
- **Combat without blocks** (Hearthstone, Pokémon, Yu-Gi-Oh, SCP runs, Cats tricks) is a set of actions inside the planner.

### 1.7 What each game supplies

| Game | Decisions the bot makes | Threat term and hidden cards | Scripted lines (`plans.py`) |
|---|---|---|---|
| Cats | card (pounce, counter), pile | 32 sampled opponent hands (Hard); Sneaky values are public per printing | Regular = `cats.md §2` priorities with the exact pile table; Hard = rollouts with Regular, ≤50 ms p95 |
| SCP | main per faction, rez, break, discard, neutralize target | Insurgency: Bayes over the 10 decklists from identity and seen cards; Foundation: exact reply over public rig and Cells | stage-and-lock, wall reuse, rez reserve, Task Force burnout line, hand-lock then mill (`scp.md §2.2-2.3`) |
| Hearthstone | main (plays, attacks, hero power), target, choice, mulligan | opponent's visible board attack plus burn reach from the remaining list | mulligan keep table per deck from self-play |
| Pokémon | main (ends on the attack), promote, choice | opponent Active with one more Energy, an evolution and Boss's Orders, over 8 worlds | opening Active and Bench |
| Yu-Gi-Oh | main, battle, respond (after the response window, unit YGO-8) | sampled set cards and hand from the remaining list | Tribe-Infecting Virus type, Armed Dragon and Graceful Charity discards |
| MTG | main, attack, block, respond, target, choice, mulligan | 8 worlds price tricks, counters into open mana and wraths | mulligan rule per deck; "hold" from hints |
| Finance | main, attack, block, respond, discard | 8 worlds; both Leverage ticks | Dark Pool staging, Monopoly race, Leverage-remover order |
| Depths | main (deploy, attach, cast, depth moves), attack with firing band, detect, intercept | defender's best detect-and-intercept reply, exact and public | fire from the target's band, Wolfpack payoffs declared last, the Black Demon and Crush-Depth loops while they exist |
| Minecraft | main (avatar action, plays, cells, Worker mines), attack columns, block | opponent's best Bed dig against what is left untapped; burn from the remaining list | mulligan keep table; Bed and Block cell choice |
| Clankers | refill, assemble (with host and target), attack, block | 8 sampled hands from the known list | refill rule, Synchronize count cap |

### 1.8 How card knowledge gets in, with the least per-card work

In order, cheapest first (`rule-bots.md §9`):

1. **None.** The engine applies the card on a fork and the evaluation scores what it leaves. This covers most cards in every game.
2. **A hint per card**, only where search cannot see the value of waiting: `{"timing": "hold" | "main2" | "opp_end", "bot_can_play": false, "role": "..."}` in `src/ai/<game>/hints.json`, keyed by card name and a sha256 of its rules text and stats. A test fails when a served card's entry is missing or stale. A `role` claim is checked against the events the card emits in its behavior test. Expected users: MTG (counters, flash, instants), Hearthstone (hard removal held for named threats), Finance (Dark Pool Orders), Yu-Gi-Oh (traps after the response window).
3. **`bot_can_play: false`** keeps a card out of every bot deck instead of shipping a misplay. The census lists these cards; a served deck may hold none.
4. **Per-card code** only for build-arounds, in `plans.py`, named in §1.7.

Hints are drafted offline by Haiku (§1.9) or, without an API key, by the building agent, and in both cases checked by the test above.

### 1.9 The cheap model

- **Model and price.** `claude-haiku-5-5`, released 2026-10-07. Per million tokens for prompts up to 100,000 tokens: input $0.10, output $0.50, cache read $0.01, 5-minute cache write $0.125, 1-hour write $0.20; the Batch API is 50% off and stacks with caching (`cheap-model.md §2`, from Anthropic's pricing page fetched 2026-12-12). Haiku 4.5 is $1 / $5.
- **Offline, the default use.** One pass per served card writes the hint of §1.8. Batch API, thinking on at `medium`, 1-hour cache, results committed. About 1,500 served cards across the ten games cost under $1 (ours, from `cheap-model.md §3`'s $0.59 per 1,000 cards with thinking).
- **Live, at launch: none.** A census test (`tests/ai/core/test_no_live_llm.py`) fails if any module under `src/ai` or `src/server` imports an LLM client outside `src/ai/core/llm.py`.
- **Live, later, only through unit H-1 (wave 9).** The client is the one in `cheap-model.md §4.2`: Anthropic SDK, `max_retries=0`, deadline 2 s, `thinking: disabled`, effort `low`, `max_tokens` 64, the fixed schema `{"choice": int}` with the range checked in code, no `temperature`, and no reasoning field. It is called only for an allow-listed decision kind, only when the planner leaves 2 to 8 candidates within a set margin or a card has no hint, and only from the seat's own view. The fallback on any failure is the bot's own choice. Caps: 20 calls per game and a dollar cap per process from the `usage` fields. Cache key: sha256 of game, decision kind, rules version, prompt version, model id and a canonical situation. Every call is logged with its tokens and latency. The first candidate is an MTG modal choice on a card with no hint (`mtg.md §4`). It runs in shadow first. It is then judged at the decision, not by whole-game win share: a gated decision is rare, and a 2-point change in game share needs about 2,400 games to see at 95% (bot critic's `ladder_math.out`). At each gated decision met in self-play, the position is forked and re-dealt, and the model's choice, the bot's choice and a random choice among the gated candidates are each played out to the end with Hard on both seats, 16 playouts per choice from the same worlds. The call is kept only if the model's choice beats both others with the 95% interval of the paired per-decision difference above zero, and a 200-pair ladder run with the call on shows no loss (lower bound of the change above −3 points). If no call site survives, H-1 deletes the client and reports the numbers.
- **Deleted**, once their callers move: `src/ai/llm/` (the `claude -p`, Ollama and OpenAI providers, the name-only disk cache, the regex JSON parsing with schema defaults), `src/ai/layers/`, the MTG LLM-brain loop in `session.py`, `CatsLLMAdapter` and `ClankersLLMAdapter`.

### 1.10 How a bot is called pretty good: the ladder

**The harness** (`src/ai/core/bench.py`, CLI `scripts/ladder.py`, built on SCP in unit CORE-2, one registry entry per game after that):

- Each seed is played twice with the seats swapped and identical shuffles (the game RNG lives on the state, unit ENG-RNG and each game's RNG unit). The reported number is the paired win share, with a bootstrap 95% interval over seed pairs.
- Games end on a per-game turn cap (1.5 times the longest game the notes measured) and a decision cap. No wall clock decides a measured game.
- Outcomes are counted as win, loss, draw at cap and error. Any error fails the run.
- Seeds come from `seed_for`, so adding a deck does not reseed the others.
- Output: the paired share per rung pair, per-deck shares, cast counts per card (the fire census), and ms per decision at p50 and p95. It also writes the `{set_summary, matchup, card_scores}` shape that `scripts/new_set/balance_loop.py` reads.
- First tests: the same seeds run in two processes with different `PYTHONHASHSEED` give identical id-free event digests (ids come from `uuid4` at `src/engine/types.py:17-18` and no seed reaches them, so every replay check renumbers ids by first appearance; measured on Hearthstone, §"What this plan rests on"); a planted inversion (easy labelled hard) fails the gate.
- The ten bespoke loops (`custom_set_tournament.play_one_game`, `variant_tournament`'s runners, `meta_`, `finance_`, `clankers_`, `cats_`, `scp_`, `mc_deck_` and the Depths adapter) move onto it and are deleted, each in its game's swap unit.

**The rungs**, per game: random-legal, the legacy bot (today's hard tier, frozen under the name `legacy` until the swap), new Regular, new Hard.

**The bar for replacing the legacy bot**, all of these:

1. Over at least 200 seed pairs (400 games) spread over the served deck pairings, new Hard wins at least 60% of games against legacy, and the 95% interval's lower bound is at least 55%.
2. New Hard is not significantly worse with any served deck. Each pair plays one pairing (X against Y) twice with the seats and bots swapped, so Hard pilots both decks; a deck's score is Hard's paired share over the pairs whose pairing includes it. The check fails a deck only when that share is below 50% by a one-sided test at 5% after Holm correction over the served decks. A flagged deck is listed with its games and gets a puzzle or a plan before the bar is retried. (The earlier "no deck's point estimate below 50%, as either seat" could not be passed: at 400 games MTG's 46 decks get about 4 games per deck and seat, and a 60% bot passes all 92 checks with probability 1.3 × 10⁻⁸; Hearthstone's 15 decks, 0.0004. It also mixed deck strength into bot strength. Bot critic's `ladder_math.out`.)
3. New Hard wins at least 95% against random-legal, and at least 55% against new Regular with the lower bound above 50%.
4. It passes every position in its game's puzzle file built from the play note's "stupid or unfair" list, and at least 90% of the positions built from the reader's note §2 lines (units PUZ-*, written before the bot by a different agent).
5. Zero errors, and Hard within the time budget of §1.4.

Why 200 pairs: with caps and the RNG fixed, games are binomial. At 400 games the worst-case 95% half-width is 1.96 × 0.5 / √400 = 4.9 points, half the 10-point margin between 50% and 60%. Criterion 1 passes a bot whose true share is 62% about 80% of the time, 65% about 98%, and 60% about half the time (bot critic's arithmetic); a builder whose run lands between 58% and 60% may extend it once, to 400 pairs, declared before the extension starts. Pairing should narrow it further (a guess until measured); the self-play floor run in each game's Hard-bot unit measures by how much. If a game's floor run shows an interval wider than the binomial one, that game's seed count rises until the half-width is at most 5 points. The ±18-point swings the notes report were 16 unpaired games per pair under wall-clock caps and a shared RNG (`ai-core.md §4`); Forge reports about ±12 points at 64 paired games (`rule-bots.md §1`).

**Against a person's line of play.** Each game's puzzle file `tests/ai/<game>/puzzles.yaml` holds positions with the expected action, taken from the reader's note §2 ("how it is played well") and the play note's bot blunders. Examples: Cats counters with the cheapest winning card and never pounces a high Scrappy card; Clankers keeps the one blocker back when the opponent's clock is faster; MTG holds No More Lies on the opponent's turn; Pokémon takes the free KO; Minecraft does not hit the avatar while a Bed stands; Finance blocks a 1-toughness 11-power attacker with a 1/4.

**Balance comes after.** Decks are retuned to be pinnacles of their archetypes only with the new Hard on both seats (the owner's standing words: balance against the strongest player; decks must be pinnacles).

---

## 2. The tearing out

### 2.1 The proof rule

Every deletion unit uses `dead-code.md`'s proof, unchanged: at the unit's base, run the full suite to a JUnit file, run each file in `direct_run_files.txt` and record its exit code, and run `python -c "import src.server.main"` (plus `npm run build` if `frontend/` changes). After the change, repeat and run `suite_diff.py` (in `scratchpad/hd/dead-code/`, copied to `scripts/safety/suite_diff.py` by unit DC-1 so it outlives the scratch folder). A deletion passes only with zero differences other than the ids of deleted tests, which the unit lists. One commit per family, so a failing commit is easy to find.

Three additions after the critics:

- **The base run is shared.** Every unit of a wave starts from the same base commit, so the coordinator runs the base suite and the direct-run files once per wave and hands each unit the paths of `base.xml` and `base_direct.txt`. A unit runs only its head. A test whose outcome differs is rerun twice at the base and twice at the head; one that changes between runs of the same commit is flaky, is listed as flaky in the report, and does not count.
- **"Identical" means id-free.** Engine ids are random (`new_id()` is `str(uuid4())[:8]`, `src/engine/types.py:17-18`, 111 call sites in `src/engine`). Every proof that compares two runs (a client-state snapshot, an event log, a digest) renumbers object, player, zone and interceptor ids by order of first appearance before comparing, and runs each side in a subprocess with `PYTHONHASHSEED=0`, the global `random` seeded and `state.rng_seed` set. A raw byte-identical comparison is never a proof.
- **Callers outside `src` move with the deletion.** Before deleting a path, the unit greps for it, and for its basename, in `.claude/`, `.codex/`, `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/server/` and `frontend/src/`. Every hit is repointed in the same unit or the deletion waits; §2.6 names the known ones and the unit that owns each. `tests/test_tool_paths.py` (DC-1) fails when a skill, command, launcher or the spectator names a repo path that does not exist, beyond a committed baseline of paths already missing at `c86569bdf`.

A unit that changes behavior on purpose (a fix, a rewrite) is not a deletion. It lists the test ids whose outcome it changes and adds a regression test for each real bug it fixes (the owner's rule in `CLAUDE.md`).

### 2.2 Order of deletion

| Order | What | Where in this plan |
|---|---|---|
| 1 | Generated output and the one-off scripts that wrote it; the 18 D1 scripts and the MTG card-wiring scripts; stale lines of `ARCHITECTURE.md`, README and AGENTS | DC-1 (wave 1) |
| 2 | 511 unreferenced definitions in the MTG card sets, real and custom (the 52 `_OLD` setups and 80 old `_execute` resolvers among them) | DC-2a, DC-2b (wave 1) |
| 3 | Each game's dead engine, bot, server and client code | the first unit of each game track (wave 1 or 2) |
| 4 | Unplayed engine copies: `cats_turn.py`, `cats_combat.py`, `yugioh_summon.py` (with the legacy Extra Decks), `yugioh_spells.py`, `yugioh_chain.py`, `_inline_resolve_attack` | CATS-3, YGO-2 (wave 2) and YGO-3 (wave 3, `yugioh_summon.py`), after the test-first step in §2.5 |
| 5 | Parallel-agent scaffolding (`_HAS_*` flags, guarded imports, fallbacks) in Depths, Clankers, Finance and Cats | DEP-1, CLK-2, FIN-3, CATS-3 (the Cats adapter's goes with it in CATS-10); proof is one seeded game's event log, identical before and after once ids are renumbered (§2.1) |
| 6 | Card setups whose every effect is `return []` | per game, in its card-census unit: each such card is fixed or cut from served decks, then the empty registration is deleted |
| 7 | Make the suite honest: invisible gates into pytest, cannot-fail tests fixed or deleted, runner boilerplate, copied test helpers | T1a-c (wave 1), T2 (wave 2), HS-14 (wave 9), T3 (wave 12) |
| 8 | Owner calls (custom MTG fan sets, Beyond Kamigawa, Beyond Ravnica, retired SCP art, rulebook PDFs) | asks; defaults in §6 |
| 9 | Legacy bots, their adapters, scripts, tournaments and tests | each game's swap unit, after its bar is met (migrate the callers, the skills of §2.6 among them, then delete, in one unit). The Ultra prompts that the spectator and launchers load stay (§2.6, ask 2) |

Deletion order 3 to 6 is folded into the game tracks because the same files are rewritten there; a repo-wide sweep would collide with them.

### 2.3 Shared code collapsed once

| Collapsed into | Replaces | Unit |
|---|---|---|
| Per-game state serialization in each server mode, behind one `ModeAdapter.client_fields` hook, plus one `mode_state` slot for new per-game fields | the per-mode blocks of `session.get_client_state` and `_serialize_{cats,clankers,scp}_state` | SRV-1 |
| One `run_game_loop` and `get_human_action` on `ModeAdapter` | 5 copies of `run_game_loop` and 6 of `get_human_action` (`dead-code.md §G`, 31% of server-mode lines are clones) | SRV-2 |
| One action result: every mode's `handle_action` returns the engine's `(ok, reason)`; a log line is written only after the engine accepts | "Action accepted" for refused moves in Minecraft, Finance, Depths, Hearthstone and Pokémon | SRV-2, then each game's refusal unit |
| One structured game log, built from engine events by a per-game `log_line(event)` template, on for every mode | ten different logs, four of them always empty | SRV-2, then each game's log unit |
| Zone gating for query and cost interceptors in `game.py` and `queries.py` | the root cause of Finance's +2/+0 and +0/+5 from the library (`finance.play.md` break 2) and the human Mage's +2 cost (`hearthstone.md §6.2`) | ENG-ZONE |
| Game RNG on the state; one seed helper | global `random` in 12 engine files and every bot | ENG-RNG and each game's RNG unit |
| `src/ai/core` (port, fork, planner, ladder) | ten private adapters with nothing in common and ten bespoke tournament loops | CORE-1, CORE-2, then each game |
| One client kit in `frontend/src/components/draft/` | per-board turn labels, logs, error boxes, end overlays and inspectors | FE-1 |
| One wiki generator and page | rulebook PDFs and the `?` rules sheets | FE-2, then each game |
| One Draft-page config per game in `frontend/src/draft/<game>.ts` | per-game branches in `Home.tsx` | FE-0 |

### 2.4 Rewritten, not patched

- **Cats engine**: a pure data core `src/engine/cats_core.py` with all 60 card effects as data (`cats.md §7.8`). The interceptor engine has a softlock, 30 of 44 dead effects, a Mood key mismatch and a second unplayed engine; patching each keeps the closures nobody can fork cheaply.
- **Clankers engine**: a rules-as-data core `src/engine/clankers_core.py` (`clankers.md §4`, recommendation). Its private dispatcher drops about 70 of 240 deck cards' abilities, card text carries design notes, and the human cannot attach, block or attack with more than one unit. The narrow resolver fix (`clankers.md §7.4`) is skipped, since the port replaces it.
- **Every game's bot**: built new on `src/ai/core`; the old adapter is deleted at the swap, not improved.
- **Hearthstone's three card-play paths and three cost functions**: one engine `play_card` and one `effective_cost` (`hearthstone.md §7.4-7.5`).
- **Pokémon's human path**: one `apply_pokemon_action` with a legality gate (`pokemon.md` U4).
- **Yu-Gi-Oh's legal actions and apply**: authoritative, replacing the text heuristics in `yugioh_legal_actions.py` (`yugioh.md` U7).
- **`tests/hearthstone/unhappy/`**: helpers into one fixture module, the 122 assert-free and always-true tests deleted, card tests routed through `play_card` (`hearthstone.md §7.22`).

### 2.5 What gets a test before it is touched

- Pokémon core rules (`tests/test_pokemon.py`, invisible today): ported to pytest in T1a before any Pokémon engine change.
- The Cats played path (`play_card_to_trick`, `resolve_trick`, `claim_pile`): tested in CATS-1 and CATS-3 before `cats_turn.py` and `cats_combat.py` go.
- The Yu-Gi-Oh played path (`_execute_action`, `combat_manager.resolve_attack`): the spell, trap and attack tests are ported to it in YGO-2 before the unplayed managers go.
- Scaffolding removal (Depths, Clankers, Finance, Cats AI): one seeded headless game per engine, recorded before the edit.
- Every server-mode move (SRV-1): the client-state JSON of one seeded match per mode, recorded before the move.
- Every engine that gets a port: its fork test (§1.3) and its replay-determinism test, before its planner.

### 2.6 Callers outside `src`

Found by the teardown critic and checked here by grep. Each row's unit does the change in the same commit as the deletion that would break it.

| Caller | What it reaches that the plan deletes | Unit | What that unit does |
|---|---|---|---|
| "Watch Claude play": `src/server/spectator.py:37` (`SUPPORTED_GAME_MODES` = pokemon, hearthstone, yugioh, mtg), started from `WatchLive.tsx:191` (`/api/spectate/start`); it spawns `scripts/launch_ultra_agent.sh` (also `launch_codex_agent.sh` from `match.py:867`), which exits 1 when `prompts/ultra_ai/<mode>.md` is missing (`launch_ultra_agent.sh:31-37`) | the Ultra prompts that PKM-9, YGO-11 and HS-13 used to delete | PKM-9, YGO-11, HS-13 | keep `prompts/ultra_ai/{pokemon,hearthstone,yugioh,mtg}.md` and both launchers (ask 2); `tests/test_tool_paths.py` checks that every mode in `SUPPORTED_GAME_MODES` has its prompt |
| `/card-fire-debug` | `scripts/play/diagnose_card_fire.py`'s SCP path (T1a); `src/ai/pokemon/{biases,scoring}.py` (PKM-9) | T1a, PKM-9 | T1a makes the command say Pokémon only (`card-fire-debug.md:23-24`, `:154`); PKM-9 points it at the ladder's fire census |
| `/test-interceptors` | the `tests/hearthstone/test_*.py` pattern (HS-14); `tests/test_lorwyn.py`, already missing | HS-14, DC-1 | HS-14 keeps the pattern valid; DC-1 corrects the missing name |
| `/llm-match` | `scripts/play/clankers_local_match.py` (CLK-7) | CLK-7 | rebases the harness on the Clankers core's `legal_actions` and `apply` (ask 10) |
| `/new-game` | `src/ai/hearthstone_adapter.py` and `minecraft_adapter.py` as templates (HS-13, MC-12); `src/engine/minecraft_combat.py` (MC-3) | MC-3, CATS-10 | MC-3 drops the `minecraft_combat.py` reference; CATS-10 makes `src/ai/cats/` the command's bot template |
| `/new-set` | `scripts/play/custom_set_tournament.py` (MTG-13); `scripts/new_set/_adapters/{depths,scp}_tournament_adapter.py` (DEP-11, SCP-8) | SCP-8, DEP-11, MTG-13 | each points its game's balance step at `scripts/ladder.py` |
| `/build-decks`, `/ng-plus`, `/ultra-loop`, `/brainstorm-variants` | `src/ai/<game>_adapter.py` with its `<GAME>_BIAS_PRESETS`, a harness named `<game>_wet_test.py`, `<game>_play.py` or `play_<game>.py` (`ultra-loop.md:63-71`), `scripts/play/{deck_tournament,variant_tournament}.py` and each `<game>_tournament.py` (deleted by the swap units) | CATS-10, once | ask 10. Default: CATS-10, the first swap, rewrites each command's discovery step once: a game with `src/ai/<game>/registry.py` is driven through `scripts/ladder.py` and `weights.json`; any other game keeps the legacy layout. Later swaps then delete legacy files without editing these commands, so no two units of one wave edit one command |
| `/rulebook` | `docs/rulebooks/` (ask 8); `src/ai/depths_adapter.py` (DEP-11) | each wiki unit | ask 8 and 10. Default: the command stops covering a game when its wiki ships |
| `spice-pass` (`.claude/skills/spice-pass.md`) | `scripts/play/{capability_test,minecraft_capability_test,custom_set_tournament,variant_tournament}.py`, `src/cards/minecraft/synergies.py`, `src/depth/` | MC-12, MTG-13, HS-14 | ask 10 |
| Beyond Kamigawa tests: `tests/test_beyond_kamigawa_depth.py:36` imports `YugiohSpellTrapManager` at module level (7 of its 13 tests drive it); `test_beyond_kamigawa.py:871`, `:1309` build `YugiohChainManager` | `yugioh_spells.py` and `yugioh_chain.py` (YGO-2) | YGO-2 | ports the 7 spell-manager tests to the played path (`_execute_action`) and rewrites or deletes the 2 chain cases by id; the BK card code is not touched (ask 5) |
| Served and BK Yu-Gi-Oh cards emit `EventType.YGO_CHAIN_LINK` (`ygo_starter.py:378`, `ygo_classic.py:40`, 22 sites in `src/cards/yugioh/beyond/kamigawa/`) | the `YGO_CHAIN_*` event types | SRV-2, YGO-8 | SRV-2 deletes only the server's `chain_links` (`session.py`, `models.py`); the event types stay until YGO-8 decides the response window |

`scripts/play/play_hearthstone.py` is the only harness `/ultra-loop` and `/ng-plus` can find for Hearthstone, so HS-1 keeps it; it goes in HS-13 with the command change.

---

## 3. What a player meets

### 3.1 Breaks, worst first, and the unit that fixes each

From the ten play notes (what a person met in a browser) and the reader's notes (what the code shows). Unit ids are defined in §4.

| Game | Breaks, worst first → unit |
|---|---|
| Cats | game hangs at round 6-7 with no way out → CATS-1 · Moods do nothing → CATS-4 · a won trick silently lands in a forced Snack pile at a 6-point cost → CATS-4, CATS-8 · end screen covered by pile cards, names no winner, has no button → CATS-8 · Commander and card text not applied → CATS-4 · Watch-bot plays 101 MTG turns → CATS-3 · Ultra fails to start → CATS-3 · Bartholomew's 10 reads "1(" → CATS-8 · Draft-page `?` opens the Magic sheet → FE-0 · Hard reads the human's hidden hand → CATS-7 |
| Clankers | a person cannot attach a part → CLK-8 · cannot block → CLK-7, CLK-8 · one attacker per turn, and two fast clicks get two through in any phase → CLK-2 (server), CLK-8 · no game reaches an end screen → CLK-1 · Combat with no eligible attacker has no button → CLK-1 · a game link in a fresh browser shows a fake board → CLK-1 · targeted transients and play triggers do nothing → CLK-3 to CLK-6 · player 1 attacks on turn 1 → CLK-7 · bonuses counted twice on screen → CLK-1 · Core ability invisible → CLK-1 · no art → CLK-9 |
| Depths | a person cannot attack, detect or intercept → DEP-5 · "Surface (End)" skips the next turn and a main phase → DEP-3 · Hard bot plays no card → DEP-1 · end screen names the wrong cause (deck-out) → DEP-9 · every card reads "Free" and refusals say nothing → DEP-3, DEP-7 · Actions, Doctrines, Crew and Weapons cannot be played → DEP-7 · a drag deploys at any depth for free (16 free Flagship damage) → DEP-6 · every Vessel shows power 0 → SRV-2 · false rules sheet → DEP-2 |
| Finance | the game freezes about 6 minutes on every bot attack and the block is lost → FIN-4 · cards in the library change Traders' numbers → ENG-ZONE · the winning attack never shows → SRV-2 · board tiles show art only, no name or numbers → FIN-5 · one attacker per turn → FIN-3 · Dark Pool Flash Order, Momentum Ignition, Front-Running Algo and others do nothing → FIN-2, FIN-6 · a played Derivative vanishes → FIN-5 · bot never blocks → FIN-1 |
| Hearthstone | hero power always errors → HS-2 · a human Mage pays 2 more for every card → ENG-ZONE, HS-4 · Fireball spends its mana and does nothing → HS-6, HS-7, HS-8 · Mirror Image has no Taunt → HS-2 · Riftclash Throne discounts every card all turn → HS-4 · end overlay traps the player → HS-2 · the winning attack never shows → SRV-2 · hand limit not enforced, returned minion keeps buffs → HS-6 · opponent's secrets revealed → HS-5 · Log always empty → SRV-2, HS-10 · page wider than the window with 7+ cards → HS-10 |
| MTG | a person cannot choose attacks or blocks → MTG-5, MTG-7 · mana carries over between turns → MTG-8 · a creature in hand makes mana → MTG-3 · Aang's Iceberg hangs and exiles nothing, Seam Rip does nothing → MTG-6 · Spree uncastable, Warp not offered → MTG-6b; Spree modes shown as blank rows → MTG-7 · the game mulligans for you → MTG-5 · spells cast with no legal target → MTG-3 · a refused action counts as a pass → MTG-5 · pinned card covers Pass; board wider than the window → MTG-14 · Log always empty; "use /choice" shown to players → MTG-7 · fake "Live now" match → FE-0 |
| Pokémon | attacks unchecked for Energy and status → PKM-3 · the bot's turn invisible and unlogged → PKM-6, PKM-7 · game-over box traps the player → PKM-1 · a second match in the same tab shows an empty board → PKM-1 · controls below the fold → PKM-7 · log reports moves that did not happen → SRV-2, PKM-3 · cards spent with no effect (Rare Candy, Ultra Ball, Judge) → PKM-3, PKM-5 · card text not applied (Twin Cannons, Heat Tackle, Icy Wind) → PKM-5 · the human never chooses opening Active, promotion or searches → PKM-4 |
| Yu-Gi-Oh | End Turn hangs 30 s and the end shows only on reload → SRV-2 · set traps never usable → YGO-6, YGO-8 · no Tribute Summon → YGO-5, YGO-6 · targeted spells spent with no target → YGO-5, YGO-6 · card text not applied (Swords, Level Limit, Mirror Force on own turn, Solemn) → YGO-4, YGO-9 · hand cards cannot be dragged → YGO-6 · a new match after Concede opens on the old one → YGO-6 · card panel cut off and covering the board → YGO-6 · "End Phase" logged as ended turn → YGO-5 |
| Minecraft | no game ends on screen → MC-0 · loss by oil counters that the screen never shows → MC-3 · Putrefy and 14 other targeted cards spend their cost and do nothing → MC-5 · one bot blocker blocks every attack → MC-4 · Worker button sends a tapped Worker and says success → MC-0, MC-3 · shown P/T is not what a mob hits for; bot gear invisible → MC-3 · card text placeholder or a Python dict → MC-8 · rules sheet describes another game → MC-0 · Menu leaves the match without asking → MC-0 |
| SCP | a person cannot choose where a card goes → SCP-5 · refused moves silent → SCP-2 · assets cannot be activated → SCP-5 · picking an Insurgency deck is ignored → FE-0 (labels), SCP-8 (seat) · rules sheet teaches a retired game → SCP-2 · a card leaves the hand at random at end of turn → SCP-3, SCP-5 · Watch cannot show SCP → SCP-8 · `/scp` hangs → SCP-2 |

Two breaks recur across games and are fixed once:

- **The action that ends the game hangs** (Finance 30 s, Yu-Gi-Oh 30 s, Hearthstone 5 s, Minecraft 5 s). The server waits for a "processed" event or a next human prompt that never comes once the game is over. SRV-2 makes game-over release every waiter and push the final state, with a regression test per mode.
- **A refused move reports success, and the log says it happened.** SRV-2 makes every mode return the engine's `(ok, reason)` and write log lines only after the engine accepts; each game's refusal unit makes its engine return a reason instead of dropping it.

### 3.2 The rule for text

Counted as the play notes counted: a word is a visible token that contains a letter. Numbers and icons are not words.

1. **A card face at rest** (hand, board, trick) holds at most 8 words, the name included: the name, cost, stats, a type icon, and icons with numbers for keywords and triggers (for example a draw icon with "1" on a Cats on-win card). Rules text is not on the face.
2. **Hover** shows the rules text and the reminder text of each keyword in a tooltip. Never flavor.
3. **Right-click** (long-press on touch) opens the inspector: full rules text, reminder text, current numbers and the **flavor**. Escape and a click outside close it. It never covers the primary buttons.
4. **Flavor** lives only in a new `flavor` field, sent apart from the rules text. It is never in the DOM at rest. Where flavor is mixed into rules text today (Cats 45% of card words, Minecraft about 20 clauses, Clankers design notes, Yu-Gi-Oh Normal monsters, two SCP cards), the game's text unit splits it. Design notes printed as rules ("Vanilla heavyweight.", "Cheap pack body.") are deleted, not moved.
5. **The board at rest** (the human's turn, mid-game, first screen at 1440×900) holds at most 100 words, of which at most 40 are outside card faces. No standing advice sentences, no decorative tickers or quips, no phase names in engine words (`PRECOMBAT_MAIN`).
6. **Every number and icon** has a tooltip that names it, and every keyword links to its wiki glossary entry.
7. **A log line** is an icon, numbers and at most 8 words.

The check (FE-1 ships it, each game's board unit turns it on): over the game's corpus renders (§4, PLAY-1), count words per face and per screen, and fail when any face or screen is over budget or any card's flavor string is in the at-rest DOM. Games measured today, first screen or page: Finance 310, MTG 285-368, Cats 280, Minecraft 285, Clankers 160-219, Depths 153-206, Pokémon 154, Hearthstone 128, Yu-Gi-Oh 79, SCP 49-69. SCP's fault is the opposite one (codes with no meaning) and is fixed by rule 6.

### 3.3 What makes a game legible

Built once in `frontend/src/components/draft/` (FE-1) and used by every board:

1. **Whose turn and what to do now.** One banner above the board, always above the fold: "Your turn · play a card", "Bot's turn", or the pending decision ("You won the trick · pick a pile", "Block?").
2. **What just happened.** The bot's turn is replayed action by action, about 400 ms each and skippable, with the acting card highlighted and an arrow or floating number. Each action also writes one log line from the engine's events. The log is visible by default and holds both seats. Hidden information stays hidden: a face-down play is logged as "set a card".
3. **Why a move is refused.** A disabled control shows its reason on hover, taken from `port.legal`. A refused submit shows the engine's reason at the control. No refused move reports success.
4. **What the numbers are.** Current values, not printed ones: effective power and toughness, remaining HP, effective cost.
5. **How it ended.** An end screen that names the winner and the cause in words ("Blastoise ex took your last Prize"), shows the final numbers, and offers Rematch and Back to Draft. Escape works. Nothing behind it stays live.
6. **It fits.** The hand and the primary buttons are inside the first screen at 1024×768 and 1440×900, with no sideways scroll.
7. **Help is one click away.** A visible Rules button and the `?` key open this game's wiki. The first match of each game opens the introduction.

### 3.4 The two-screen introduction

One per game, from the game's `frontend/src/draft/<game>.ts` content, drawn by the shared `IntroScreens` component with the game's real card faces and icons.

- Screen 1: the goal and what you do on a turn. Screen 2: the game's own mechanic and how combat or scoring reads on the board. The seeds are in each game note's unit list (`cats.md §7.13`, `clankers.md §7.19`, `depths.md §7.14`, `finance.md §7.17`, `hearthstone.md §7.21`, `minecraft.md §7.22`, `mtg.md §7.24`, `pokemon.md` U17, `scp.md §7.13`, `yugioh.md` U13).
- At most 60 words per screen, and never a third screen. Every game term links to the glossary.
- Shown before the first match of that game (a per-browser flag, read in try/catch so a blocked storage still shows it once per session), and reopenable from Rules.
- The Draft page and front door copy "No metas, no tutorial — read the rules and figure it out" is replaced in FE-0.
- Check: a vitest per game renders both screens, counts words, checks every glossary term is linked, and fails on a third screen.

### 3.5 The wiki

- **Where.** `/draft/<game>/wiki`, one shared page (`frontend/src/pages/DraftWiki.tsx`) rendering a payload from `/api/wiki/<game>` (`src/server/routes/wiki.py`). The payload is built at request time by `src/wiki/<game>.py` from the game's card registry, its served deck lists and a rules-constants module, so it cannot drift from the code.
- **What.** A manual page (turn, resources, win and loss, each mechanic with exact numbers), a glossary (every keyword and icon, one sentence each), every card in a served deck (face, full rules text, flavor, stats) and the deck lists. No strategy (the owner's standing word).
- **Numbers come from code.** Manual templates take numbers only through `{CONSTANT}` slots; a test fails on a digit literal in a template.
- **The check that each card does what its page says**, per game, as a join:
  1. Every card on a served deck's page has a behavior test through the real play path (`tests/cards/<game>/`), registered by the card's definition key (module and name; names repeat: 43 names appear more than once among the 4,167 real-set MTG definitions, 38 of them besides the basic lands, such as Banishing Light in 3 sets, counted from the critic's name table) and by `text_sha`, a sha256 of the rules text exactly as the built wiki prints it. A census test fails on a served card with no test, and on a test whose `text_sha` differs from the printed text (the text changed and the test did not). A registration by name alone proved nothing about the text, so a card whose page was false passed.
  2. Each behavior test names the sentences of the printed text it proves (`@covers("…")`). The census fails when a sentence of a served card's printed text is covered by no test, or a `covers` string is not in the current text.
  3. A verb floor, as `tests.md §4.4` asks: the behavior-test fixture records the state before and after, and for each covered sentence that holds a verb from a fixed table (deal N damage, draw N, gain or lose N life, destroy, exile, return to hand, create a token, add a counter, discard, search) it checks the matching change in a state field the engine reads (life, hand size, zone, counters, objects), with the number when the sentence gives one. A test that asserts nothing about its sentence fails the floor.
  4. For the rules-as-data games (Cats, Clankers, and the FINM, ABYS and Minecraft cards whose text is rendered from data) the text is rendered from the same effect data the engine runs, and the interpreter has one test per verb.
  5. The fire census from the game's Hard ladder run lists every served card the bot never played. A served deck holds none, or the unit report names why.
  6. Every glossary and manual entry names the test that proves it, and a test fails if that test id is not collected.
- **Replaces** the `?` rules sheets (`frontend/src/data/rulesSheets/*.md`) and the rulebook files in `docs/` (on the owner's word, §6). Until a game's wiki ships, its false rules sheet is rewritten to what is true in that game's first client unit.

### 3.6 "Normal mechanics"

The owner's words: "More games would benefit from normal mechanics, a wiki, and an introductory 'here's the very basics of how to play' in a couple of screens."

- **Best reading.** The mechanics a card player expects work, and work as printed. You choose your attackers and blockers. A targeted card asks for a target. A trap can answer on the opponent's turn. You make your own mulligan, discard and search choices. A card costs what it says. The game says who won and why. For the four licensed games that means their real rules where the engine has them; for the six original games, the same verbs behave the same way. Nearly every break in §3.1 is a failure of this kind.
- **Other reading.** Redesign the six original games toward familiar mechanics: for example a Cats round where the leader plays first, Clankers without the half-turn compute clock, a simpler Depths ladder, a symmetric SCP.
- **A third, from the dictation.** "a manual, mechanics": a manual and mechanics pages beside the wiki, matching his standing word that every game ships a manual and a read-only wiki.

The plan builds what all three readings need: every break fixed, every printed rule working, and a manual page in every wiki. It redesigns no game's own mechanic until he answers. Yu-Gi-Oh's response window is built as one response link (a set trap answers an attack or a summon), not the full Spell Speed chain, pending the same answer.

Design calls the plan makes and reports, on his standing word that the design is the builder's and changes on evidence:

- **Cats.** The Sneaky value is printed as a second number. Trinkets attach to one of your piles (attaching is your play for the round and forfeits that trick). Each Commander gets an effect the core expresses. A Mood played as Counter rewrites the trick's rule. Attention markers become a per-player counter. The Snack rule stays as coded (only the winner's own Snack forces the claim).
- **Clankers.** Starting HP is the Core's printed value, the deathclock ticks for both seats, the turn-1 combat skip applies to both seats, simultaneous breach is a draw, and the refill stays optional.
- **Depths.** Deck-out stays a loss and is shown. Deploying below the default band costs the dive. Whether the Black Demon and Crush-Depth loops stay as Deep Strike's win condition is decided in DEP-6 by ladder evidence, starting from once per Vessel per turn.
- **Finance.** Orders are cast on your own turn or in response to an Order or Strategy; the four combat tricks with no castable moment (Sub-Penny Intercept, Efficient Frontier, Cancel Order, Pre-Market Raid) are retexted or cut.
- **Hearthstone.** The Draft door's default becomes Vanilla Hearthstone; Riftclash, Stormrift and Frierenrift stay under Customize with their global rules shown as badges.

---

## 4. The order

### 4.1 Cats goes first, as the model

The owner named the cat game. It is also the right model on the evidence:

- It is the smallest game (60 cards, 9 rounds, at most 7 options per decision), so the whole slice (core, bot, board, text split, wiki, introduction) fits in about ten units.
- It has every class of problem the program fixes: a softlock, dead effects, a cheating bot, flavor mixed into rules text on every face, a turn the player cannot follow, no wiki and no introduction.
- Its engine is cheap to rewrite as pure data, which makes it the first user of the planner's rollout leaf and of the rendered-text wiki check.

Cats leads each layer: its core lands first (W3), its board is the first user of the client kit (W5), its wiki and introduction are the first of their kind (W6). Each later game copies the Cats unit that did the same job. SCP is the first game on the ladder (CORE-2, W2), because it already plays deterministic seeded games at 0.01 s each (`tests.md §3`).

### 4.2 How units run

- **One unit, one agent, a few hours.** A unit ends in its stated proof, green at its head, and is committed in its own worktree (the repo's sparse-checkout list in `CLAUDE.md`). Commit milestones at once: parallel worktree agents reset the main checkout.
- **Files.** A unit touches only the files in its row. Each game's track owns its own files: `src/engine/<game>*`, `src/cards/<game>/**`, `src/ai/<game>*` and `src/ai/<game>/**`, `src/server/modes/<game>*`, `src/wiki/<game>.py`, the game's frontend files (`frontend/src/games/<game>*`, `pages/<Game>GameView.tsx`, `hooks/use<Game>Game.ts`, `components/game/<Game>*`, `frontend/src/draft/<game>.ts`, `data/rulesSheets/<game>.md`), `tests/test_<game>*`, `tests/ai/<game>/`, `tests/cards/<game>/`, `scripts/play/<game>*`, `prompts/ultra_ai/<game>*`, and its `docs/` pages. Shared files belong to the one unit named for them in §4.3 in that wave. In a unit row, "<Game> frontend files" means the game's board, hook, view and component files and never `frontend/src/draft/<game>.ts`, which only the rows that name it touch (so MC-13 and MC-14 can share wave 10).
- **One unit per track per wave.** Two units of one track run in the same wave only where the table marks the second with ∥, and their file lists are disjoint. A unit whose predecessor slipped slips with it; the track keeps its order.
- **Machine.** This Mac is shared and loaded. At most 8 units run at once, each runs only its own tests while building, and the full suite and `suite_diff` run once per unit at the end. Ladder runs over 10 CPU-minutes go to the machine the owner names (§6, ask 9).
- **Proof words.** "suite_diff" is the proof rule of §2.1. "Regression test" is a test that fails on the base commit and passes after. "Bar" is §1.10. "Kit" is FE-1. "Wiki checks" and "intro checks" are §3.5 and §3.4.
- **`CLAUDE.md` is not edited by any unit.** Its stale card figures (line 168) are left for the coordinating session.

### 4.3 Shared files and their owner, by wave

| Shared file | W1 | W2 | W3 | W4 | Later |
|---|---|---|---|---|---|
| `src/server/session.py` | SRV-1 | SRV-2 | MTG-5 | MTG-7 | MTG track only (MTG-13 deletes its MTG parts) |
| `src/server/models.py`, `frontend/src/types/game.ts` | SRV-1 | SRV-2 | SCP-4 | — | no per-game edits: new fields go in `mode_state` |
| `src/server/modes/base.py`, `src/engine/mode_adapter.py` | SRV-1 | SRV-2 | MC-3 | — | — |
| `src/server/routes/match.py` | — | SCP-2 | YGO-3 | — | PKM-10 (W8), FIN-12 (W9) |
| `src/server/routes/bot_game.py` | — | CATS-3 | YGO-3 | — | — |
| `src/engine/types.py`, `src/server/spectator.py`, `scripts/launch_*_agent.sh` | — | — | — | — | not edited by any unit; read by `tests/test_tool_paths.py` |
| `.claude/commands/*.md`, `.claude/skills/*.md` | T1a (`card-fire-debug.md`), DC-1 (`test-interceptors.md`, the `test_lorwyn` name only) | — | MC-3 (`new-game.md`) | — | the units of §2.6, one command per unit per wave |
| `src/server/services/game_registry.py` | — | — | YGO-3 | — | SCP-10 (W8), CLK-9 (W9) |
| `src/server/main.py`, `frontend/src/App.tsx` | — | FE-2 | — | — | — |
| `frontend/src/pages/Home.tsx`, `FrontDoor.tsx`, `components/lab/*`, `components/brand/modes.ts` | FE-0 | — | — | — | — |
| `frontend/src/pages/WatchLive.tsx` | — | — | — | — | SCP-8 (W6) |
| `frontend/src/pages/GameView.tsx` | — | — | — | MTG-7 | MTG track only |
| `src/engine/game.py` | — | ENG-ZONE | ENG-RNG | HS-6 | — |
| `src/engine/queries.py`, `src/cards/interceptor_helpers.py` | — | ENG-ZONE | — | — | — |
| `src/engine/turn.py`, `src/engine/turn_state.py` | — | MTG-8 | ENG-RNG | — | — |
| `src/engine/mode_adapter.py` (after W3) | | | | | HS-12 (W8) |
| `src/engine/pipeline/**` | HS-2 | — | — | — | MC-6 (W6) |
| `requirements-server.txt` | CORE-1 | — | — | — | H-1 (W9) |
| `scripts/ci_quick.sh`, `pytest.ini`, `tests/conftest.py` | — | T2 | — | — | T3 (W12) |
| `src/ai/__init__.py`, `src/engine/__init__.py` | — | — | — | — | the first swap unit listed in its wave (§4.5); another swap unit in that wave that needs them waits one wave |

### 4.4 Wave 1, in full

Subtract, split the shared files, and stop the worst breaks a player meets today. 23 units, all independent, with disjoint file lists; run them in batches of at most 8. Final: each unit's brief is `wave-1/<unit>.md`, written to be handed to a builder as is; where a brief and this table differ, the brief wins. YGO-1 left wave 1: per-seat Yu-Gi-Oh adapters need `src/server/modes/ygo.py:39-42` (one adapter for every seat), which SRV-1 owns in this wave, so the fix joins YGO-3 (wave 3), which owns that file and both route files.

Suggested batches (each needs nothing from another; the order only spreads load): batch 1 SRV-1, CORE-1, DC-1, T1a, CATS-1, HS-2, MTG-2, FIN-1; batch 2 FE-0, T1b, T1c, DC-2a, CATS-2, SCP-1, MTG-3, DEP-1; batch 3 DC-2b, HS-1, PKM-1, MTG-1, CLK-1, MC-1, MC-0.

| Unit | Change | Files | Proof | Needs |
|---|---|---|---|---|
| SRV-1 | Split session state by game. Move `_serialize_{cats,clankers,scp}_state` and the per-mode blocks of `get_client_state` (Pokémon, Yu-Gi-Oh, Minecraft, Finance, Depths) into a `client_fields(session, viewer) -> dict` hook on each server mode. Add one `mode_state: dict` to `GameStateResponse` and `modeState` to the TS type, for every later per-game field. No behavior change. | `src/server/session.py`, `src/server/models.py`, `src/server/modes/*.py`, `frontend/src/types/game.ts`, new `tests/server/test_client_state_snapshots.py`, `tests/server/snapshot_recorder.py` and fixtures | Before the move, a recorder plays one seeded game per mode to its end (or 80 decision points) and records `get_client_state()` for both viewers at every decision point, ids renumbered (§2.1); run under `coverage`, it must execute every line SRV-1 moves, and a branch no seeded game reaches (Finance stack with a pending response, Depths combat context, Yu-Gi-Oh chain, Cats claim) gets a constructed fixture state. After the move, every snapshot is identical. `python -c "import src.server.main"`; `npx tsc --noEmit` | — |
| FE-0 | Draft page by registry. Each game's Draft config (blurb, decks, difficulty list, Watch-bot flag, Customize panel) moves to `frontend/src/draft/<game>.ts`. `?` and a clickable Rules button open the selected game's sheet. The difficulty list becomes Regular and Hard (sending today's `medium` and `hard`); Easy and Ultra leave the selector (§6, ask 2). False copy fixed: "Charizard ex vs Mewtwo VMAX", "RAID THE END", "Chain links", deck counts, "12 real Standard sets", "No metas, no tutorial", the fake "Live now" MTG match (`Home.tsx:529-565`, a hard-coded `HD-8F4A`; the spectator's real Watch page is untouched). The LLM-duel, Ultra-mirror and Claude-against-Ultra buttons (`Home.tsx:223-300`, `:1064`) move unchanged into the config of the game they start and stay until MTG-13. SCP's human deck list shows Foundation decks only, labelled so, until SCP-8. | `frontend/src/pages/Home.tsx`, `FrontDoor.tsx`, new `frontend/src/draft/*`, `frontend/src/components/lab/{RulesSheet.tsx,engineMeta.ts}`, `frontend/src/components/brand/modes.ts` (the blurbs that hold "Twelve real Standard sets", "Chain links", "raid the End"), `frontend/src/hooks/useQuestionMark.ts` | vitest per game: `?` with that game selected opens its sheet; the selector shows Regular and Hard; `npm run build` | — |
| CORE-1 | Core types, fork, redeal and seeds: `src/ai/core/{port,fork,seeds,budget}.py` as in §1.2-1.4, with `redeal` in `GamePort`, `fork_for_seat`, `redeal_pools`, the server-attachment cut and the id-free `state_digest`; cloudpickle pinned. | new `src/ai/core/*`, `tests/ai/core/test_fork.py`, `test_redeal.py`, `test_seeds.py`, `requirements-server.txt` | On an MTG and a Hearthstone fixture: 0 closure cells in the fork point at the original; stepping the fork 2 turns leaves the original's digest unchanged; a game held by a live `GameSession` with a pending action future forks and the fork holds no session; over 50 redeals the top 5 library cards and next 3 RNG draws match the true game no more than chance; two true states with the same view and seed redeal to the same digest. `seed_for` equal across two processes with different `PYTHONHASHSEED` | — |
| T1a | Pokémon gates into pytest. `test_pokemon.py`'s 161 checks and the meaningful `test_pokemon_ai.py` checks become test functions; `test_pokemon_ui.py` is deleted; `test_card_fire_debug.py` keeps its Pokémon half and loses SCP tests 4-6, `scripts/play/diagnose_card_fire.py` loses its SCP path (it imports the retired engine), and `.claude/commands/card-fire-debug.md` says Pokémon only. The four `test_pokemon_horizons*.py` files (an MTG set) are renamed `test_mtg_pokemon_horizons*.py`. | those files | `pytest --collect-only` collects them (about 71 core-rule tests); each failing check is `xfail(strict=True)` naming the break, listed in the report | — |
| T1b | Clankers and MTG gates into pytest: `test_clan_text_drift.py`, `test_mha_interceptors.py`, `test_otj_interceptors.py`, `test_one_piece_interceptors.py`. Delete `test_clan_interceptors.py` (it fires synthetic events and passes dead effects, `clankers.md §5.8`); CLK-3 to CLK-6 bring behavior tests. | those files | collected and run; failures xfail with reasons | — |
| T1c | Yu-Gi-Oh, BRV and BK gates into pytest (`test_ygo_lord_atk_swings`, `test_ygo_recovery_fixes`, `test_beyond_ravnica*`, `test_beyond_kamigawa*`). The demo and stress scripts leave `tests/`: `test_ai_game`, `test_ai_games`, `test_decks_direct`, `test_stress_*_random` to `scripts/stress/`; `test_ai_pain_points` and `test_netdecks` deleted. | those files | collected; xfail list | — |
| DC-1 | Generated output and one-off scripts: the five `.*_reports/` folders, `tests/fixtures/fan_set_card_text_snapshot.json`, `artifacts/cats_llm_tournament.json`, the 18 D1 scripts, and the card-wiring scripts of `mtg.md §5` rows 1-2 except `ai_strategy_benchmark.py`. Stale lines of `ARCHITECTURE.md` (four-mode, pipeline size, "deliberate" chain, tests not pytest); README, AGENTS and `/test-interceptors` name `test_lorwyn`. Copies `suite_diff.py` and `direct_run_files.txt` to `scripts/safety/`. Adds `tests/test_tool_paths.py` (§2.1, §2.6) with its baseline. | those files, `scripts/safety/suite_diff.py`, `tests/test_tool_paths.py`, `tests/fixtures/tool_paths_baseline.txt` | suite_diff; the census fails on a planted reference to a missing script and on removing `prompts/ultra_ai/mtg.md` | — |
| DC-2a | 511-definition census, real MTG sets: unreferenced definitions, the 80 old `_execute` resolvers. One commit per set file. | `src/cards/<real set>.py` | suite_diff; `python -c "import src.cards"` | — |
| DC-2b | Same, custom MTG sets: the 52 Harry Potter `_OLD` setups and the unreferenced definitions. | `src/cards/custom/*.py` | suite_diff; `python -c "import src.cards.custom"` | — |
| CATS-1 | Softlock: `end_round` refills any empty hand to 5; a player with no card at all loses the trick. | `src/engine/cats.py`, `tests/test_cats_softlock.py` | Regression test: 200 seeded human-vs-bot games through `CatsModeAdapter.handle_action` with a scripted human all reach `game_over` at round 9 | — |
| CATS-2 ∥ | Delete the dead Cats LLM path and stale process documents (`cats.md §7.4`), except the rulebook, `docs/games/cats.md` and `docs/strategy/cats.md` (code comments in `cats.py`, `cats_adapter.py` and `CATS/__init__.py` and the Cats prompt name them; CATS-9 replaces them with the wiki). | `src/ai/cats_llm_adapter.py`, `scripts/play/cats_llm_{demo,tournament}.py`, `tests/test_cats_llm.py`, `docs/games/cats_{punchlist,phase1_retro,phase2_retro,5phase_skills_analysis,10phase_skills_analysis,llm_tournament_results,deckbuilding_pass,claude_strategy}.md` | grep finds no importer; suite_diff | — |
| SCP-1 | Dead SCP tooling and retired-game leftovers that are not server files (`scp.md §7.1-7.2`): `scp_archetype_winreasons.py`, `scp_breach_probe.py`, `rec`, `add_liberation`, `add_containment`, `BREACH_FREE_MULTIPLIER`, the four retired deck plans, the `foundations_beyond` docs, `frontend/public/scp_art_manifest.json`, `test_report_win_split`. | those files | grep; `tests/test_scp*.py` pass | — |
| HS-1 | Dead Hearthstone code and one definition per card (`hearthstone.md §7.1-7.2`). `scripts/play/play_hearthstone.py` stays (§2.6). | `scripts/play/meta_tournament.py`, `scripts/stress/stress_test_{hearthstone,stormrift}.py`, `src/engine/hearthstone_{combat,turn,mana}.py` stubs, `tests/hearthstone/unhappy/test_hs_unhappy61.py`, `src/cards/hearthstone/{basic,classic,warrior,decks}.py` | grep; a test that every HS name is defined once; decks resolve the same cards | — |
| HS-2 ∥ | Hero power click (the click event is sent as `targetId`, `HSHeroPortrait.tsx:140`, `useHSGame.ts:84-87`); Victory and Defeat get Rematch and Back buttons and Escape; header reads `turn_number`; Mirror Image tokens get Taunt (token keywords read from `keywords` as well as `abilities`). | `frontend/src/components/game/HSHeroPortrait.tsx`, `HSGameBoard.tsx`, `frontend/src/hooks/useHSGame.ts`, `frontend/src/pages/HSGameView.tsx`, `src/engine/pipeline/handlers/zone.py` | Regression tests: vitest that the hero-power request body holds no DOM object; engine test that a Mirror Image token has Taunt and an attack must target it | — |
| PKM-1 | Dead Pokémon UI and false words (`pokemon.md` U1): delete `PKMSetupOverlay` and one of the two choice modals; game-over text names the real cause, derived from the final state the client already has (Prizes left, the loser's deck and board), never the fixed "You collected all your prize cards!" (`PKMGameBoard.tsx:939-942`); header turn; the end box gets Rematch, Back and Escape; a second match in the same tab loads the new match (reset the store on a new match id); rules sheet's Prize line. | `frontend/src/components/game/PKM*.tsx`, `frontend/src/pages/PKMGameView.tsx`, `frontend/src/hooks/usePokemonGame.ts`, `frontend/src/data/rulesSheets/pokemon.md` | vitest: strings, end-box buttons, a store test that a new match id clears the old state; `npm run build` | — |
| MTG-1 | Dead MTG bot code (`ai-core.md §1` list, `mtg.md §5` rows 3-8) and two bot bugs: the `_get_mana_value` crash (`ai-core.md §8.2`) and pure mana abilities scored as actions (`mtg.md §7.2`). | `src/ai/{engine,heuristics,evaluator}.py`, `src/ai/strategies/*.py`, `frontend/src/components/game/PhyrexianCardFrame.tsx` and its `.phx-*` block in `frontend/src/index.css`, `tests/test_ai.py`, `tests/test_ai_strategy_refinement.py`, new `tests/test_ai_regressions_w1.py` (not the files T1c moves) | grep finds no callers; regression tests for both bugs; the 10 benchmark scenarios give the same results; `npm run build` | — |
| MTG-2 ∥ | Trample and menace (`mtg.md §7.5`). | `src/engine/combat.py`, `tests/test_mtg_combat_rules.py` | Regression tests: 5/5 trampler blocked by a 1/1 deals 4 to the player; a lone blocker on menace is refused | — |
| MTG-3 ∥ | Hand-zone abilities only from `setup_in_hand`; flash; a spell with a required target needs one; Floodfarm Verge's "Activate only if" condition read where `priority.py` offers mana abilities (`mtg.md §7.4, 7.6, 7.7`, `mtg.play.md` break 13). No card file is edited (DC-2a owns them this wave); a fix that needs one moves to MTG-6 and is reported. | `src/engine/priority.py`, `tests/test_mtg_priority_rules.py` | Regression tests: Zhao and Demolition Field in hand offer nothing, a cycling card still does; Aang's Iceberg castable in the opponent's end step; No More Lies not offered on an empty stack; Floodfarm Verge offers no {U} without a Plains or Island | — |
| CLK-1 | Clankers client, honest states (`clankers.md §7.1-7.2`): delete the mock fixture; empty state with no match; game-over overlay from the top-level state; P/I not counted twice; HP maximum; Core passive shown; pass button in Combat; the server's refusal shown; rules sheet rewritten to what is true. | `frontend/src/hooks/useClankersGame.ts` (+test), `frontend/src/games/clankers.tsx`, `frontend/src/data/rulesSheets/clankers.md` | vitest: overlay on game over, P/I equals the server's numbers, pass in Combat with no attacker, refusal shown | — |
| DEP-1 | Depths bot imports and fallbacks (`depths.md §7.1`); the Hard tier is deleted (its `deepcopy` fails and it plays no card, `depths.play.md` break 3), so Hard maps to the medium logic until DEP-10. | `src/ai/depths_adapter.py`, `src/engine/depths_combat.py` (:63-121, :209-259, :762-771), `src/engine/depths_turn.py` (the introspection helpers of `depths.md §5`), new regression tests | `depths_adapter.DepthBand is depths.DepthBand`; a medium LayMine for MID lands at MID; regression test: a Hard seeded bot game deploys at least one Vessel; one seeded medium-against-medium game's event log identical before and after, ids renumbered (§2.1) | — |
| FIN-1 | The bot never blocks: fix the call at `finance_turn.py:471` and the two wrappers (`finance.md §7.1`). | `src/engine/finance_turn.py`, `scripts/play/finance_tournament.py`, `tests/test_finance_smoke.py`, `tests/test_finance_block_regression.py` | Regression test: an AI defender with a wall blocks and the blocker takes damage | — |
| MC-1 | Minecraft shared-card mutation and end-of-turn expiry (`minecraft.md §7.2-7.3`). | `src/cards/minecraft/{alpha,phyrexia,horror}.py`, `src/engine/minecraft.py`, `src/engine/minecraft_turn.py`, `tests/test_minecraft_regressions.py` | Regression tests: Enchanting Table in game A leaves game B's Iron Sword at 4; Elder Guardian's and Blaze's pumps are gone next turn | — |
| MC-0 ∥ | Minecraft client: an end screen from `is_game_over` and `winner` (no game ends on screen today); Menu asks before leaving; a grid card places on one click; the Worker list drops a tapped Worker; the rules sheet rewritten to the real game. | `frontend/src/pages/MCGameView.tsx`, `frontend/src/components/game/MCGameBoard.tsx` (+test), `frontend/src/hooks/useMinecraftGame.ts`, `frontend/src/data/rulesSheets/minecraft.md` | vitest: end screen on game over, one-click placement, tapped Worker not offered | — |

### 4.5 The waves

| Wave | What it does | Units |
|---|---|---|
| W1 | Subtract, split shared files, stop the worst breaks | §4.4 |
| W2 | Foundations: ladder on SCP, honest `ci_quick`, zone gating, one server loop, result and log, client kit, wiki shell, puzzles written; per-game rule fixes and dead code | CORE-2, T2, ENG-ZONE, SRV-2, FE-1, FE-2, PUZ-×10, CATS-3, SCP-2, SCP-3∥, HS-3, PKM-2, YGO-2, MTG-4, MTG-8∥, CLK-2, DEP-2, DEP-3∥, FIN-2, FIN-3∥, MC-2 |
| W3 | Game RNG and the planner; Cats core; rules APIs and human-path fixes | ENG-RNG, CORE-3, CATS-4, SCP-4, HS-4, HS-5∥, PKM-3, YGO-3, MTG-5, MTG-6∥, CLK-3, DEP-4, DEP-5∥, FIN-4, MC-3 |
| W4 | Cats on its core with a Regular bot; first ports; human paths | PLAY-1, CATS-5, CATS-6∥, SCP-6, HS-6, PKM-4, YGO-4, MTG-7, MTG-6b∥, CLK-4, DEP-6, DEP-7∥, FIN-5, FIN-6∥, MC-4 |
| W5 | Cats Hard bot and board (the template); SCP Insurgency and client; forward models | CATS-7, CATS-8∥, SCP-7, SCP-5∥, HS-7, PKM-5, PKM-6∥, YGO-5, MTG-9, MTG-10∥, CLK-5, CLK-B1∥, DEP-8, DEP-9∥, FIN-7, FIN-8∥, MC-5 |
| W6 | Cats wiki, intro and swap; SCP swap; bots for HS, Pokémon, Depths, Finance | CATS-9, CATS-10∥, SCP-8, HS-8, HS-9∥, PKM-7, PKM-8∥, YGO-6, YGO-7∥, MTG-11, CLK-6, DEP-10, FIN-9, MC-6, MC-9∥ |
| W7 | Bars and swaps for the first group | BROWSER-cats, SCP-9, HS-10, HS-11∥, PKM-9, YGO-8, MTG-12, CLK-7, CLK-B2∥, DEP-11, FIN-10, FIN-11∥, MC-7, MC-10∥ |
| W8 | MTG swap; decks; text | SCP-10, HS-12, PKM-10, YGO-9, MTG-13, MTG-14∥, CLK-8, DEP-12, MC-8, MC-11∥ |
| W9 | The Haiku trial; second swaps | H-1, BROWSER-scp, BROWSER-dep, HS-13, HS-14∥, PKM-11, YGO-10, YGO-12∥, MTG-15, CLK-9, FIN-12, MC-12 |
| W10 | Wikis and intros of the long tracks | BROWSER-pkm, BROWSER-fin, BROWSER-mtg, HS-15, YGO-11, CLK-10, CLK-11∥, MC-13, MC-14∥ |
| W11 | Last swaps, owner calls | BROWSER-hs, YGO-13, CLK-12, MC-15, OWN-* |
| W12 | Suite cleanup; last browser passes | T3, BROWSER-ygo, BROWSER-clk, BROWSER-mc |

Two in-wave faults the teardown critic found are fixed here: SCP-5 needed PLAY-1 in the same wave (both were W4; SCP-5 now runs in W5 beside SCP-7, with disjoint files), and T3 needed every game track while YGO-13, CLK-12 and MC-15 shared its wave and its `tests/**` files (T3 now runs alone in W12 with the report-only browser passes). A third, found in this revision: YGO-1 and SRV-1 both needed `src/server/modes/ygo.py` in W1 (YGO-1 joined YGO-3).

Yu-Gi-Oh, Clankers and Minecraft are the long tracks: Yu-Gi-Oh because its bot waits for the response window, Clankers because of its rewrite, Minecraft because 15 targeted cards and 109 placeholder texts come before an honest bot.

### 4.6 The shared track after wave 1

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| CORE-2 | 2 | The ladder harness of §1.10, with the SCP registry entry and the legacy SCP bots as the first rungs | `src/ai/core/bench.py`, `scripts/ladder.py`, `src/ai/scp/registry.py`, `tests/ai/core/test_bench.py` | identical id-free digests over 20 seeds in two processes with different `PYTHONHASHSEED`; a planted inversion fails the gate; criterion 2's Holm test fails a planted weak-pilot deck and passes a mirror; the self-play floor on 200 pairs is recorded; no wall clock in the path | CORE-1 |
| T2 | 2 | `ci_quick.sh` scoped honestly (`tests.md` T2): game markers from a conftest table, domains for cats, clankers and scp, escalation against the merge base, the escalation paths fixed, vitest when `frontend/` changed; a census test that every `tests/test_*.py` collects at least one test and none skips at module level; the three wave-1 copies of the id-renumbering rule (SRV-1's snapshot recorder, DEP-1's log test, CORE-1's `state_digest`) reduced to one, `tests/helpers/ids.py`, which the two tests import and which `state_digest` matches by test | `scripts/ci_quick.sh`, `pytest.ini`, `tests/conftest.py`, `tests/test_suite_census.py`, `tests/helpers/ids.py`, the two wave-1 tests' helper lines | a test that each domain selects exactly its game's files; a scratch-repo test that a committed change to shared code escalates; census green | T1a-c |
| ENG-ZONE | 2 | A query or cost interceptor whose source is outside the battlefield applies only to that source, unless the card declares the zone; Hearthstone cost auras register on the battlefield only | `src/engine/game.py` (`create_object`), `src/engine/queries.py`, `src/cards/interceptor_helpers.py` (cost auras), `tests/test_zone_gating.py` | regression tests: an HF Trader in play reads its printed power with HFT Feed Colocation in the library; Risk Manager reads 1/4; a human Mage casts Mana Wyrm with 1 mana while Sorcerer's Apprentice is in the library; suite_diff names every intended change | — |
| SRV-2 | 2 | One `run_game_loop` and `get_human_action` on `ModeAdapter`, the copies in Finance, Hearthstone, Minecraft, Pokémon and Yu-Gi-Oh deleted. `handle_action` passes the engine's `(ok, reason)` through and logs only after acceptance. Structured log entries (seat, icon, card ids, amount) from a per-mode `log_line(event)` hook, on for every mode. Game over releases every waiter and pushes the final state. Board power is sent for any object that has power. The human mulligan offer survives a socket that connects after `/start`. The server's `chain_links` field deleted (the `EventType.YGO_CHAIN_*` members stay: served and BK cards emit them, §2.6) | `src/server/modes/{base,finance,hs,mc,pkm,ygo}.py`, `src/server/session.py`, `src/server/models.py`, `src/engine/mode_adapter.py`, `frontend/src/types/game.ts` | regression tests per mode: the game-ending action returns within 1 s with the final state; an engine reason reaches the client (stub engine); a Depths Vessel serializes its power; grep shows one loop; SRV-1 snapshots unchanged except the named fields | SRV-1 |
| FE-1 | 2 | The client kit of §3.2-3.3 (`TurnBanner`, `ActionLog` with a replay queue, `RefusalNote`, `EndScreen`, `Inspector` with right-click, long-press, Escape and flavor, `KeywordTip`, `IntroScreens`) and `frontend/src/test/wordsAtRest.ts` (word counter and flavor-at-rest check) | new `frontend/src/components/draft/*`, `frontend/src/test/wordsAtRest.ts` | vitest per component; the counter matches the play notes' rule on fixture DOMs | — |
| FE-2 | 2 | The wiki shell of §3.5 and its shared checks | `src/server/routes/wiki.py`, `src/server/main.py`, new `src/wiki/*`, `frontend/src/pages/DraftWiki.tsx`, `frontend/src/App.tsx`, `tests/wiki/test_wiki_checks.py` | schema test; route test with a fixture builder; vitest render; each of these planted faults fails: a digit literal in a template, a missing test id, a card whose text changed after its test (stale `text_sha`), a sentence no test covers, and a test whose "deal 3 damage" sentence is backed by an effect that deals 2 | — |
| PUZ-<game> (×10) | 2 | The game's puzzle file (§1.10, item 4): positions as data, the expected action, and the note line each comes from; at least 12, every play-note blunder included. Written by an agent that builds none of that game's bot units | `tests/ai/<game>/puzzles.yaml` | the consuming bot unit loads every position; the file cites a note line per position | — |
| ENG-RNG | 3 | Library shuffles and the shared engine files' global `random` calls go through `_get_rng(state)` (per-game files move in their own units) | `src/engine/game.py`, `src/engine/turn_state.py`, `src/engine/turn.py`, other shared engine files found by grep | same seed, same id-free event digest across two processes with the global `random` perturbed between them | — |
| CORE-3 | 3 | `planner.py`, `determinize.py`, `evaluate.py` (§1.4-1.5), proved on a small fixture card game in the tests | `src/ai/core/{planner,determinize,evaluate}.py`, `tests/ai/core/*` | lethal found when present, and a "lethal" that needs one world's draw is refused; the plan spends exactly `search_nodes` plus its replays; same seed, same choice; two true states with the same view give the same choice (the critic's test: the planner cannot read hidden cards through its forks); the planner module calls `fork_for_seat` and never `fork` (an import check); a line is executed only up to its first chance action | CORE-1 |
| PLAY-1 | 4 | The server-level seeded walk (`tests.md §4.2`, layer 1) as a helper, first on SCP; it saves each serialized state to a corpus. Each game's board unit adds `tests/play/test_walk_<game>.py` and `frontend/src/test/corpus/<game>.test.tsx` | `tests/play/walk.py`, `tests/play/test_walk_scp.py`, `tests/fixtures/corpus/scp/` | fails on a refused offered action, a refusal with no reason, a success that changes nothing, an exception, or no end within N actions; a planted reasonless refusal fails | SCP-4 |
| H-1 | 9 | The Haiku live trial of §1.9 | `src/ai/core/llm.py`, `requirements-server.txt`, `src/ai/mtg/bot.py` (gated slot), `tests/ai/core/test_llm.py` | shadow agreement logged; per-decision paired playouts against the bot's choice and the random-among-gated choice; a 200-pair no-harm ladder run; the call site kept or deleted with the numbers in the report | MTG-12, ask 3 |
| T3 | 12 | The 269 cannot-fail tests fixed or deleted and the `__main__` runner boilerplate removed (`dead-code.md` wave 7, the Hearthstone part done by HS-14) | `tests/**` | suite_diff listing each changed id; census green | all game tracks |
| OWN-* | 11 | The owner-call deletions he approves (§6) | as named there | suite_diff | his answers |
| BROWSER-<game> | after the track | One whole game in a real browser at 1440×900 and 1024×768 with clicks, drags and right-clicks, checked against every break in §3.1 for that game, the text counts and the end screen (the owner's standing word: integration last) | report only | every listed break is gone; a new break becomes a unit | the game's last unit |

### 4.7 The game tracks

Each row is one unit. "∥" marks a unit that runs in the same wave as the row above it, with disjoint files. The note reference gives the detail; this table decides scope and order. Wave-1 rows are in §4.4 and are not repeated.

**Cats** (the model)

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| CATS-3 | 2 | Ultra maps to the Hard logic; Watch-bot runs through `CatsModeAdapter.run_game_loop`; the checks of `test_cats_smoke` and `test_cats_first_set` move to the played path; then `cats_turn.py`, `cats_combat.py`, the knock-over path (`make_pile_activated`, `activate_pile_card`, `CATS_KNOCK_OVER`, its button and tests), the dead `SNACK_RUSH_V3` literal and `FLUFFINBOTTOM_ATTENTION` are deleted | `src/server/modes/cats.py`, `src/server/routes/bot_game.py`, `src/engine/cats{,_turn,_combat}.py`, `src/cards/cats/CATS/decks.py`, `tests/test_cats_*.py`, `frontend/src/games/cats.tsx` (button only), `prompts/ultra_ai/cats.md` | an Ultra or Hard match starts; a Watch-bot game reaches round 9 with 9 frames and a result; suite_diff names the removed ids | CATS-1 |
| CATS-4 | 3 | Pure core (§2.4, `cats.md §7.8`) with the design calls of §3.6; each card's rules text is rendered from its effects and its flavor moves to `flavor`; the 4 cards in no deck are cut | `src/engine/cats_core.py`, `src/cards/cats/CATS/*.py`, `tests/test_cats_core.py`, `tests/cards/cats/` | one behavior test per card through `apply`; property test: random legal play always ends at round 9; every rules text equals its rendering | CATS-3 |
| CATS-5 | 4 | The server on the core; `last_trick` (both cards, owners, rule, Sneaky values, winner, pile, points) in `mode_state`; `log_line` templates; a refused pile names its reason; the interceptor path of `cats.py` deleted | `src/server/modes/cats.py`, `src/engine/cats.py` | server tests; CATS-1's 200-game test on the core; `last_trick` filled after an AI-won round | CATS-4, SRV-2 |
| CATS-6 ∥ | 4 | Port, registry and the Regular bot (§1.7), with fork and replay tests | `src/ai/cats/*`, `tests/ai/cats/*` | ≥95% against random-legal over 200 pairs; every blunder puzzle; median decision under 50 µs | CATS-4, CORE-3, PUZ-cats |
| CATS-7 | 5 | The Hard bot: 32 determinized worlds with Regular rollouts; self-play floor; the bar against legacy | `src/ai/cats/*` | the bar; p95 under 50 ms; the redeal tests of §1.3 and CORE-3's same-view-same-choice test on Cats positions (checking the bot's view alone missed its rollouts) | CATS-6, CORE-2 |
| CATS-8 ∥ | 5 | The board on the kit (`cats.md §7.5-7.6`): banner, the last trick held with "you" and "them" and the rule that decided it, running score, pile previews with points and the forced Snack, end screen; faces of Value, Category icon, Sneaky number and trigger icons; the layout breaks of `cats.play.md` (z-index, "Round 10 of 9", "1(", pale Fluffy values, pile spill); the Cats walk and corpus | Cats frontend files, `tests/play/test_walk_cats.py`, `frontend/src/test/corpus/cats.test.tsx` | vitest frames (claim, AI-won, Sneaky, forced Snack, end); the word-budget gate on; flavor only after `contextmenu` | CATS-5, FE-1, PLAY-1 |
| CATS-9 | 6 | Wiki and introduction; `docs/cats_rulebook.*`, its build template, the rules sheet, `docs/games/cats.md` and `docs/strategy/cats.md` deleted, and the code comments that cite them pointed at the wiki | `src/wiki/cats.py`, `frontend/src/draft/cats.ts`, those files, the comment lines in `src/engine/cats.py` and `src/cards/cats/**/__init__.py` (`cats_adapter.py` goes in CATS-10) | wiki checks; intro checks | CATS-5, FE-2 |
| CATS-10 ∥ | 6 | Swap: the server seats the new bot at Regular and Hard; `cats_adapter.py`, `cats_tournament.py` and their tests deleted; decks retuned to pinnacles with Hard on both seats; the discovery step of `/build-decks`, `/ng-plus`, `/ultra-loop` and `/brainstorm-variants` rewritten once to prefer `src/ai/<game>/registry.py` and the ladder (§2.6), and `/new-game`'s bot template becomes `src/ai/cats/` | `src/server/modes/cats.py`, `src/ai/cats_adapter.py`, `scripts/play/cats_tournament.py`, `src/cards/cats/CATS/decks.py`, `.claude/commands/{new-game,build-decks,ng-plus,ultra-loop,brainstorm-variants}.md`, tests | the bar met; every deck 40-60% with Hard on both seats; the fire census lists no served card | CATS-7, CATS-8 |

**SCP**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| SCP-2 | 2 | Ultra refused for SCP before any agent is spawned; the two retired prompts deleted; the view shows refusals, a no-match state at `/scp`, Contain only at threshold and readable win reasons; the rules sheet rewritten to the current game | `src/server/routes/match.py` (ultra branch), `prompts/ultra_ai/scp*.md`, `frontend/src/pages/SCPGameView.tsx`, `frontend/src/hooks/useSCPGame.ts`, `frontend/src/data/rulesSheets/scp.md` | regression test: an SCP Ultra request spawns no process; vitest for the refusal, the no-match state and Contain | — |
| SCP-3 ∥ | 2 | Rules API (`scp.md §7.5` engine half, §7.7): `Action`, `legal_actions`, `apply`, RNG on the state, discard and neutralize as decisions | `src/engine/scp.py`, `src/engine/scp_turn.py`, new `src/engine/scp_actions.py`, `tests/test_scp_actions.py` | property test over random states; seeded replay identical; fork test | SCP-1 |
| SCP-4 | 3 | The server through `apply`; the duplicate turn start and end and the dead human-turn path deleted; the bot's turn logged with each run's steps (target, each layer met, the freed card, cards trashed or milled); retired SCP fields out of `models.py` and the TS types | `src/server/modes/scp.py`, `src/engine/scp_turn.py`, `src/server/models.py`, `frontend/src/types/game.ts` | server test: one bot turn gives a log entry per action and per run step; `tsc` | SCP-3, SRV-2 |
| SCP-5 | 5 | Client: placement (new or walled cell, or a central), Activate, the human's rez prompt, discard choice; the board read by eye (icons with tooltips, threshold on cells, a score area, layer type and strength); `SCPBoard.tsx`'s copy merged | SCP frontend files, `src/server/modes/scp.py` | server test per new action; vitest; SCP corpus and word budget | SCP-4, FE-1, PLAY-1 |
| SCP-6 | 4 | Port, registry and the Foundation bot (§1.7) | `src/ai/scp/*` | Foundation puzzles; fork test | SCP-3, CORE-3, PUZ-scp |
| SCP-7 | 5 | The Insurgency bot: deck belief, determinized turn plans, strikes on lockable heat, hand-lock then mill, Research runs, trap reading; the bar for both seats | `src/ai/scp/*` | the bar per faction; finds the hand-lock from the fixed Dr. Light position | SCP-6 |
| SCP-8 | 6 | Swap; a human can play the Insurgency (faction pick, all 10 decks, break choices during a run); Watch lists SCP; `scp_adapter.py` and `scp_tournament.py` deleted, and `/new-set`'s SCP balance step (`scripts/new_set/_adapters/scp_tournament_adapter.py`) moved onto the ladder | `src/server/modes/scp.py`, `frontend/src/draft/scp.ts`, SCP frontend files, `frontend/src/pages/WatchLive.tsx`, `src/ai/scp_adapter.py`, `scripts/play/scp_tournament.py`, `scripts/new_set/_adapters/scp_tournament_adapter.py`, `.claude/commands/new-set.md` (SCP lines), tests | server test with the human in seat 1; the bar met | SCP-5, SCP-7 |
| SCP-9 | 7 | Wiki and introduction (screen 1 Foundation, screen 2 Insurgency) | `src/wiki/scp.py`, `frontend/src/draft/scp.ts`, `frontend/src/data/rulesSheets/scp.md` | wiki checks; intro checks | SCP-8, FE-2 |
| SCP-10 | 8 | The pool rebalanced with the new bots on both seats (Task Force once per turn, the five dominated economy cards, copy limit); SCP leaves the deckbuilder (fixed decks only) | `src/cards/scp/*`, `src/server/services/game_registry.py` (SCP rows), `frontend/src/games/scp.tsx` | Foundation 40-60% over all pairings; all five win axes live; no stalls | SCP-8 |

**Hearthstone**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| HS-3 | 2 | RNG on the state for the HS engine and cards (`hearthstone.md §7.8`) | `src/engine/hearthstone_*.py`, `src/cards/hearthstone/*.py` | same seed, same digest over 20 runs in two processes | HS-1 |
| HS-4 | 3 | One `effective_cost`; Void Matrix and Throne discounts with `uses_remaining` (§7.4) | `src/engine/hearthstone_turn.py`, `hearthstone_legal_actions.py`, `src/ai/hearthstone_adapter.py` (cost only), `src/cards/hearthstone/riftclash.py` | regression tests: Mana Wyrm at 1 mana for a human Mage; Preparation makes Fireball cost 1; the Throne discounts the first spell only; Void Matrix on every path | ENG-ZONE, HS-3 |
| HS-5 ∥ | 3 | Opponent secrets as count and owner; the weapon on the hero with durability; the opponent's class and hero power shown (§7.3) | `src/server/modes/hs.py`, HS board frontend files | client-state test; vitest | HS-2, SRV-2 |
| HS-6 | 4 | One `play_card`, `use_hero_power` and `attack` returning ok, reason and events, called by the human path, the bot and legal actions; the bot's own play code deleted; reasons reach the client; hand limit 10; a returned minion resets (§7.5-7.6) | `hearthstone_turn.py`, `hearthstone_legal_actions.py`, `hearthstone_adapter.py`, `src/server/modes/hs.py`, `src/engine/game.py` (`use_hero_power`) | a human Fireball on a minion deals 6; Explosive Trap goes live; attacking past a Taunt is refused with its reason; all HS tests green | HS-4, HS-5 |
| HS-7 | 5 | Target specs (the 7 `requires_target` cards, the 19 random-target deck cards, Choose One, Fireblast, Lesser Heal) and complete legal actions with targets, choices and positions, with no engine-to-AI import (§7.9-7.10) | `src/cards/hearthstone/*.py`, `hearthstone_legal_actions.py` | `random_targets.py` reports 0 for deck cards; per-card target tests; property test | HS-6 |
| HS-8 | 6 | The client takes playable, cost and targets from the server; drag-to-target, hero power targets, hero and weapon attacks, Windfury, placement, Choose One; the client rule copies deleted (§7.11) | HS frontend files | vitest; a headless server test per action type | HS-7 |
| HS-9 ∥ | 6 | Port, registry, the planner bot at Regular and Hard, features, hints for hard removal | `src/ai/hearthstone/*` | puzzles; fork test; Hard turn within budget | HS-7, CORE-3, PUZ-hs |
| HS-10 | 7 | Log and paced bot turn on the kit, hero damage floaters, faces to budget, the three variant rules as badges, Riftclash text to 12 words or fewer without Rift Storm clauses, layout fits with 7 or more cards, the HS walk and corpus | HS frontend files, `src/server/modes/hs.py` (`log_line`), `src/cards/hearthstone/riftclash.py` (text) | a bot turn of N actions gives N log entries; word budget; no sideways scroll | HS-8, FE-1, PLAY-1 |
| HS-11 ∥ | 7 | Opponent model, weight tuning, the bar | `src/ai/hearthstone/*` | the bar | HS-9 |
| HS-12 | 8 | Mulligan: the rule in the engine, a client screen, a bot keep table from self-play (§7.12, §7.18) | `hearthstone_turn.py`, `src/engine/mode_adapter.py` (starting hand), HS frontend, `src/ai/hearthstone/*` | start-of-game tests; the keep table's lift measured on the ladder | HS-10, HS-11 |
| HS-13 | 9 | Swap: `hearthstone_adapter.py`, its three test files, the codex harness and its prompt (`hearthstone_codex_player.md`), the HS paths in `variant_tournament.py` and `stormrift_play.py`, and `scripts/play/play_hearthstone.py` deleted (the commands already prefer the registry, CATS-10). `prompts/ultra_ai/hearthstone.md` stays: the spectator loads it (ask 2) | those files, `src/server/modes/hs.py` | the bar met; grep; `tests/test_tool_paths.py` green | HS-11, HS-12 |
| HS-14 ∥ | 9 | `tests/hearthstone/unhappy/`: one fixture module, the 122 assert-free or always-true tests deleted, card tests through `play_card`; the depth-gate tests and `src/depth/calibration/hearthstone.toml` deleted (§7.22) | `tests/hearthstone/**`, `tests/test_hearthstone_depth.py`, that file | `test_audit.py` reports 0; suite time recorded | HS-6 |
| HS-15 | 10 | Wiki and introduction; decks to pinnacles with Hard on both seats; Vanilla the default variant | `src/wiki/hearthstone.py`, `frontend/src/draft/hearthstone.ts`, `src/cards/hearthstone/decks.py`, the variant deck lists | wiki and intro checks; every deck 40-60% | HS-13 |

**Pokémon**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| PKM-2 | 2 | Dead backend (`pokemon.md` U2, without the shim) and RNG on the state (U5) | `src/ai/pokemon/{scoring,adapter}.py` (dead parts), `src/engine/pokemon_{turn,combat,status}.py`, `src/cards/pokemon/sv_starter.py` (shuffles), the run-once scripts, `codex-pokemon-strategy/`, the three BRV pipeline docs | grep; Pokémon pytest green; two seeded games give identical transcripts | T1a |
| PKM-3 | 3 | `apply_pokemon_action` with the legality gate (U4): no attack without its Energy or while Asleep or Paralyzed, Rare Candy only with a target, an Ability once per turn set by the engine, the retreat target checked before the cost, evolution ownership and zones checked; the server and the bot call it and return its reason; the first-turn rules made one rule | `src/engine/pokemon_turn.py`, `pokemon_legal_actions.py`, `src/server/modes/pkm.py`, `src/ai/pokemon/adapter.py` (calls only) | regression test per refusal; the play note's 1-Energy Flare is refused with a reason | PKM-2 |
| PKM-4 | 4 | The human chooses (U8): opening Active and Bench, promotion, Ultra Ball discards and search, Nest Ball target, Rare Candy pair, Super Rod picks, Tool holder; Tools playable; the bot answers the same choices; `_choose_ai_*` deleted | `pokemon_turn.py`, `pokemon_combat.py`, `sv_starter.py`, `src/server/modes/pkm.py`, the PKM choice modal | server test per choice; vitest | PKM-3 |
| PKM-5 | 5 | Evolution stacks (U7) and the SV pool finished (U9): 10 attack effects, 3 Abilities, Judge, Artazon through the Stadium path, Choice Belt; the Pidgeot ex line fixed or dropped | `pokemon_turn.py`, `sv_starter.py`, `tests/cards/pokemon/` | one behavior test per card; fire count in seeded self-play | PKM-4 |
| PKM-6 ∥ | 5 | Log from events for both seats (U6) | `src/server/modes/pkm.py` (`log_line`), new `src/server/modes/pkm_log.py` | server test: a bot turn's attach, attack and KO lines | PKM-4, SRV-2 |
| PKM-7 | 6 | The board (U10-U11): legal actions in `mode_state`; attack buttons only when legal, with damage after Weakness; legal evolution targets only; refusals; Trainer faces of name and type; rules on hover and the inspector on right-click; floaters on the Active and Bench; remaining HP; bench Energy pips; controls above the fold; the paced bot turn | PKM frontend files, `src/server/modes/pkm.py` | vitest; walk and corpus; word budget | PKM-5, PKM-6, FE-1, PLAY-1 |
| PKM-8 ∥ | 6 | Port, registry and bot v1 (U12) | new files in `src/ai/pokemon/` | puzzles; fork test | PKM-5, CORE-3, PUZ-pkm |
| PKM-9 | 7 | Opponent reply and determinization (U13), the bar, then the swap (U14): the flag table, `scoring.py`, `lethal.py`, `trainers.py`, `context.py`, `biases.py`, the BRV scorers and the `pokemon_adapter.py` shim (13 importers repointed) deleted; `/card-fire-debug` pointed at the ladder's fire census (it names `biases.py` and `scoring.py`); `prompts/ultra_ai/pokemon.md` stays for the spectator (ask 2) | `src/ai/pokemon/*`, `src/ai/pokemon_adapter.py` and its importers, `src/server/modes/pkm.py`, `scripts/play/diagnose_card_fire.py`, `.claude/commands/card-fire-debug.md` | the bar met; grep; `tests/test_tool_paths.py` green | PKM-8 |
| PKM-10 | 8 | Decks to pinnacles and a deck picker (U15) | `src/cards/pokemon/*` (SV decks), `frontend/src/draft/pokemon.ts`, `src/server/routes/match.py` | round robin at Hard, each pairing 40-60% unless designed as a counter; each deck's ex fires | PKM-9 |
| PKM-11 | 9 | Wiki and introduction (U16-U17) | `src/wiki/pokemon.py`, `frontend/src/draft/pokemon.ts` | wiki and intro checks | PKM-10, FE-2 |

**Yu-Gi-Oh!**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| YGO-2 | 2 | The spell, trap and attack tests move to `_execute_action` and `combat_manager.resolve_attack`; then `yugioh_chain.py`, `yugioh_spells.py`, `_inline_resolve_attack`, the zero-caller helpers, Giant Germ's dead body, `_kuriboh_resolve` and the duplicate imports are deleted (U2). The Beyond Kamigawa tests are moved first: `test_beyond_kamigawa_depth.py` imports `YugiohSpellTrapManager` at module level (`:36`), so deleting `yugioh_spells.py` would remove all 13 of its tests; its 7 spell-manager tests are ported to `_execute_action`, and the 2 `YugiohChainManager` cases (`test_beyond_kamigawa.py:871`, `:1309`) are rewritten on the played path or deleted by id. BK card code is not touched | `src/engine/yugioh_{chain,spells,turn,combat,helpers}.py`, `src/cards/yugioh/ygo_{classic,optimized}.py` (dead parts), `tests/test_yugioh*.py`, `tests/test_beyond_kamigawa*.py` | `ci_quick.sh yugioh` green; grep; suite_diff names every changed BK test id, and each ported test passes | T1c |
| YGO-3 | 3 | Per-seat bot adapters (the former YGO-1, `yugioh.md` U1: `match.py:485-495` and `bot_game.py:340-343` give both seats one strategy, and `modes/ygo.py:39-42` builds one adapter for every seat; the fix builds one adapter per seat behind a dispatcher with the turn manager's handler interface, strategies kept per seat in `ai_profiles_by_player`). One card per name and one deck registry (U3); deck legality (U5): the Yugi and Kaiba copy counts fixed, the unsummonable Extra Deck cards and `yugioh_summon.py` with its tests removed; `_yugioh_extras` fixed | `src/cards/yugioh/*.py` (not `beyond/`), `src/engine/yugioh_summon.py`, `tests/test_yugioh_summons.py`, `src/server/routes/{match,bot_game}.py`, `src/server/services/game_registry.py`, `src/server/modes/ygo.py` | a bot-against-bot match with two decks gives each seat its own deck's strategy; every offered deck resolves to one definition per name and passes `DeckRules`; extras non-None for monsters | YGO-2 |
| YGO-4 | 4 | Battle, phases and tributes through the pipeline (U4) | `src/engine/yugioh_{turn,combat}.py`, `src/cards/yugioh/ygo_optimized.py` (`_battle_destroyed_filter`), tests | one test per mechanism; fire census for the ten cards U4 names | YGO-3 |
| YGO-5 | 5 | The server side of the human path (U6a-c): `tribute_ids` checked; a targeted card without a target is refused with a reason; set traps and Quick-Plays activate from the field; monster effects mapped; Attack refused outside Battle; "End Phase" logs "moved to"; the End Phase discard is a choice; Set in Battle refused | `src/server/modes/ygo.py`, `src/engine/yugioh_turn.py` | server-mode test per case | YGO-4 |
| YGO-6 | 6 | The client: tribute picker, target picker, activate a set card, monster effect control, Attack only in Battle, hand drag (the server sends the fixed 5-slot zones), a new match clears the old, the card panel inside the viewport with Escape | YGO frontend files, `src/server/modes/ygo.py` (slot shape) | vitest; a server test of the slot shape | YGO-5 |
| YGO-7 ∥ | 6 | Authoritative `legal_actions`, synchronous `apply` with phase moves, RNG on the state, fork test (U7) | `src/engine/yugioh_legal_actions.py`, `src/engine/yugioh_turn.py`, tests | property test from 200 seeded positions; fork test | YGO-5 |
| YGO-8 | 7 | The response window (U8): one response link on attack and summon declarations; a respond-or-pass choice for the human; the server validates every action against `legal_actions` | `src/engine/yugioh_{turn,combat}.py`, `src/server/modes/ygo.py`, YGO respond prompt | U8's tests; fire census of the traps on the opponent's turn | YGO-6, YGO-7 |
| YGO-9 | 8 | Every blank card in the eight offered decks implemented or cut (U9), each deck kept a pinnacle of its archetype | `src/cards/yugioh/*.py` (not `beyond/`) | per-card behavior tests; census: no blank card in a served deck | YGO-8 |
| YGO-10 | 9 | Port, registry and the beam planner with determinized set cards (U10a) | `src/ai/yugioh/*` | puzzles; fork test; budget | YGO-7, YGO-9, CORE-3, PUZ-ygo |
| YGO-12 ∥ | 9 | Faces and flavor (a Normal monster's text becomes flavor), repeated LP and phase text removed, a log with effect results, the paced bot turn, effective ATK and DEF, local art with a fallback (U11a-b) | YGO frontend files, `src/server/modes/ygo.py` (`log_line`), `src/cards/yugioh/*.py` (flavor field) | vitest; walk and corpus; word budget | YGO-8, FE-1, PLAY-1 |
| YGO-11 | 10 | Response policy by search, tuning, the bar; swap: `yugioh_adapter.py`, the deck-quality proxy, the codex referee, the two wet scripts (their cases moved to tests) and the `ygoCardArt.ts` duplicate deleted (U14); `prompts/ultra_ai/yugioh.md` stays for the spectator (ask 2) | those files | the bar met; grep; `tests/test_tool_paths.py` green | YGO-10 |
| YGO-13 | 11 | Wiki, a true rules sheet and the introduction (U12-U13) | `src/wiki/yugioh.py`, `frontend/src/draft/yugioh.ts`, `frontend/src/data/rulesSheets/yugioh.md` | wiki and intro checks | YGO-11, YGO-12, FE-2 |

**MTG**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| MTG-4 | 2 | Deck census test and a short Draft deck list of working pinnacle decks with distinct names (`mtg.md §7.14`); inert stub registrations of served cards deleted | `src/decks/*.py`, `frontend/src/draft/mtg.ts`, `tests/test_mtg_deck_census.py` | the census test passes on the new list | — |
| MTG-8 ∥ | 2 | Mana pools empty at the end of each step and phase (§7.3) | `src/engine/turn.py`, `tests/test_mtg_mana_pool.py` | regression test: the probe can no longer cast Ugin off two lands | MTG-1 |
| MTG-5 | 3 | Refusals return a reason and keep priority (§7.8); the human declares attackers and blockers through a pending request, AI seats use `AIEngine`'s planners until MTG-13, and `_get_attacks`/`_get_blocks` are deleted (§7.9); the human mulligan and bottom choice (§7.11); "use /choice" removed | `src/server/session.py`, `src/server/modes/mtg.py`, `src/engine/priority.py` | session tests: the human attacks with a subset; the AI declines a losing attack; blocks follow the declarations; the human keeps or mulligans | MTG-2, MTG-3, SRV-2 |
| MTG-6 ∥ | 3 | The served decks' broken cards wired, one card per commit (§7.15): Seam Rip, Soul-Guide Lantern, Marang River Regent, Tersa Lightshatter, Burnout Bashtronaut, Ugin, Aang's Iceberg's exile | the set files that define them (named by MTG-4's census), `tests/cards/mtg/` | per-card behavior test; a fire check in a seeded game | MTG-4 |
| MTG-7 | 4 | Client combat (toggle attackers and confirm, assign blockers, refusal shown), mana abilities out of the action list, choice labels by card name, a pending choice never lost, the MTG log on (§7.10, 7.12, 7.13) | `frontend/src/pages/GameView.tsx`, `components/game/GameBoard.tsx`, `components/actions/{ActionMenu,ChoiceModal}.tsx`, `stores/gameStore.ts`, `src/server/session.py` (log) | vitest; session test: a cast and a combat produce log entries | MTG-5 |
| MTG-6b ∥ | 4 | Spree castable with labelled modes; Warp offered | `src/engine/spree.py`, `src/engine/priority.py`, the warp cast path | regression tests: Three Steps Ahead casts its draw mode; Nova Hellkite warps for {2}{R} | MTG-5 |
| MTG-9 | 5 | Port: a decision only where a non-pass, non-mana action exists; `apply` through the priority system; fork and replay tests; registry | `src/ai/mtg/{port,registry}.py`, tests | fork test; replay; the ladder runs MTG with legacy | MTG-7, CORE-3, ENG-RNG |
| MTG-10 ∥ | 5 | Combat model and solver (§1.6), differential test, 15 combat puzzles | `src/ai/mtg/combat.py`, `tests/ai/mtg/test_combat*.py` | differential on 200 positions; the combat puzzles | MTG-2 |
| MTG-11 | 6 | Main-phase planner with a hold option, responses, hints for served cards (§1.8), a mulligan rule per deck, deck plans as weights | `src/ai/mtg/*`, `src/ai/mtg/hints.json` | puzzles: holds No More Lies, curves out, Lynx waits for the nonbasics | MTG-9, MTG-10, PUZ-mtg |
| MTG-12 | 7 | Determinized risk, tuning, the bar | `src/ai/mtg/*` | the bar | MTG-11 |
| MTG-13 | 8 | Swap: the server uses the new bot for actions and combat; `AIEngine`, the strategies, evaluator, heuristics, reactive, scoring, `layers/`, `llm/`, tracing and benchmark files, the LLM-brain loop and the LLM-duel buttons deleted; the MTG tournament scripts (`custom_set_tournament`'s loop, `deck_tournament`, the `variant_tournament` MTG path, `regression_check`, `capability_test`, `mtg_spice_loop`) and the script references of `/new-set` and `spice-pass` move onto the ladder (§2.6; the other commands already prefer the registry, CATS-10). The LLM-duel and Ultra-mirror buttons go; `prompts/ultra_ai/mtg.md` and the spectator stay (ask 2) | `src/server/session.py`, `src/server/modes/mtg.py`, the old `src/ai/*.py`, `src/ai/__init__.py`, `scripts/play/*` (MTG), `.claude/commands/new-set.md` and `.claude/skills/spice-pass.md` (calls only), `frontend/src/draft/mtg.ts` (where FE-0 put the two buttons) | the bar met; grep; `ci_quick.sh mtg` green; `tests/test_tool_paths.py` green | MTG-12 |
| MTG-14 ∥ | 8 | Faces without reminder text, keyword icons on the battlefield, the stack with text and target, the opponent's graveyard, an end screen with the cause, the pinned panel clear of Pass, the layout fits (§7.22) | MTG frontend files other than `draft/mtg.ts` | vitest; walk and corpus; word budget | MTG-7, FE-1, PLAY-1 |
| MTG-15 | 9 | Wiki (the served decks' cards and an exact keyword glossary) and introduction (§7.23-7.24) | `src/wiki/mtg.py`, `frontend/src/draft/mtg.ts`, `frontend/src/data/rulesSheets/mtg.md` | wiki and intro checks | MTG-14, FE-2 |

**Clankers** (rewritten as rules-as-data)

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| CLK-2 | 2 | Dead code (`clankers.md §5` items 2-8 and 10, keeping the blocking shim until CLK-7); the server accepts ATTACK only in Combat | `src/ai/clankers_adapter.py` (dead members), `src/engine/clankers_{turn,combat}.py` (fallbacks, keyword copy), `src/cards/clankers/__init__.py`, `src/cards/clankers/CLAN/candidate_decks.py`, `scripts/play/clankers_{candidate_tournament,llm_tournament}.py`, `rebuild_clankers_rulebook.py`, `src/ai/clankers_llm_adapter.py`, the listed docs, `tests/test_clan.py`, `tests/test_clankers_llm_harness.py` (harness half), `src/server/modes/clankers.py` (attack phase) | regression test: two quick ATTACKs in Reassemble are refused; grep; suite_diff | — |
| CLK-3 | 3 | The core: plain state, an effect vocabulary and one resolver, the pending decision (refill, assemble with host and target, attackers, blockers), `legal_actions` and `apply`, target specs, the rule set of §3.6; the vanilla cards and FORGE as data; rules text rendered from data | new `src/engine/clankers_core.py`, new `src/cards/clankers/CLAN/data/{common,forge}.py`, `tests/test_clankers_core.py`, `tests/cards/clankers/` | fuzz: 200 games of random legal actions end with the invariants held (slot caps, compute ≥ 0, one zone per object); a behavior test per ported card; fork test | CLK-2 |
| CLK-4 | 4 | ETHOS as data (the draw engine works) | `clankers_core.py`, `CLAN/data/ethos.py`, tests | per-card tests; the draw fire count above 0 in seeded games | CLK-3 |
| CLK-5 | 5 | MIRTH as data | `clankers_core.py`, `CLAN/data/mirth.py`, tests | per-card tests; the Synchronize lord switches off at 4 | CLK-4 |
| CLK-B1 ∥ | 5 | Port, registry, the block solver and attack chooser on the core (`clankers.md §7.14`) | `src/ai/clankers/*` | combat puzzles (a free kill is blocked; a unit is held back when their clock is faster); differential against the core | CLK-4, CORE-3, PUZ-clk |
| CLK-6 | 6 | BULWARK as data (armor absorbs) | `clankers_core.py`, `CLAN/data/bulwark.py`, tests | per-card tests; armor fire count above 0 | CLK-5 |
| CLK-7 | 7 | Switch: the server and the bot-vs-bot loop run on the core; human blocks through the pending decision; a log line per action; the closure engine (`clankers.py`'s card dispatch, `clankers_turn.py`, `clankers_combat.py`), the old card closures and the old-engine tests deleted; the thread harness `clankers_local_match.py` rebased on the core's `legal_actions` and `apply`, so `/llm-match` keeps working (§2.6, ask 10) | `src/server/modes/clankers.py`, `src/engine/clankers{,_turn,_combat}.py`, `src/cards/clankers/CLAN/*.py` (old), `scripts/play/clankers_local_match.py`, `.claude/commands/llm-match.md`, tests | server test: the AI attacks, the human blocks, damage lands on the blocker; a seeded game through the server equals the core-only run | CLK-6 |
| CLK-B2 ∥ | 7 | Deploy search over 8 sampled hands, tuning, the bar | `src/ai/clankers/*` | the bar | CLK-B1, CLK-6 |
| CLK-8 | 8 | The client from legal actions: drop a part on a chassis, move a floor part, activate, pick targets, select several attackers and confirm, answer blocks; floor cards inspectable | Clankers frontend files | vitest per interaction; walk and corpus | CLK-7 |
| CLK-9 | 9 | Faces of name, cost, stats and keyword icons; a flavor field for Cores and cards; the design-note texts deleted; the 151 PNGs served; turns counted per player; labels with tooltips; the paced bot turn | Clankers frontend files, `src/server/services/game_registry.py` (Clankers rows), `CLAN/data/*.py` (text) | word budget; flavor only on right-click; every card shows its art | CLK-8, FE-1 |
| CLK-10 | 10 | Swap: `clankers_adapter.py` and `clankers_tournament.py` deleted; Regular and Hard | those files, `src/server/modes/clankers.py` | the bar met; grep | CLK-B2, CLK-8 |
| CLK-11 ∥ | 10 | Wiki and introduction; the rulebook files deleted | `src/wiki/clankers.py`, `frontend/src/draft/clankers.ts`, `docs/rulebooks/clankers_*` | wiki and intro checks | CLK-9, FE-2 |
| CLK-12 | 11 | Decks to pinnacles with Hard on both seats; the two Cores in no deck placed or cut | `CLAN/data/decks.py` | every deck 40-60% | CLK-10 |

**Depths**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| DEP-2 | 2 | Rules in the engine and combat: one detection table (combat's; PERISCOPE costs 1 everywhere), `count_vessels` excludes the Flagship, attack triggers see the whole attack (`depths.md §7.2` without oxygen, §7.5); the rules sheet rewritten | `src/engine/depths.py`, `src/engine/depths_combat.py`, `frontend/src/data/rulesSheets/depths.md`, tests | a test per rule; three Pack Runners all get +1 | DEP-1 |
| DEP-3 ∥ | 2 | Turn and server: oxygen and the inline loss duplicates deleted; "Surface (End)" no longer answers END_TURN to the next two requests (`depths_mode.py:112-123`); the turn manager keeps the refusal message and the mode returns it; the log written after acceptance | `src/engine/depths_turn.py`, `src/server/modes/depths_mode.py`, tests | regression tests: End in MANEUVER ends only this turn; a 2T card with 1T is refused with "Needs 2T, you have 1T" | DEP-1 |
| DEP-4 | 3 | One charge-gain path and working activated abilities (§7.3-7.4) | `src/engine/depths.py`, `src/cards/depths/**`, `tests/cards/depths/` | a parametrized test over every card whose text says "gain"; Battery Reroute, Salvage Diver and Forward Torpedo Tube | DEP-2 |
| DEP-5 ∥ | 3 | A human can fight (§7.9): ENGAGEMENT asks the human for attackers with a firing band, detections and interceptors; the combat context is sent | `src/engine/depths_turn.py`, `src/server/modes/depths_mode.py`, Depths combat panels | the human-attack and human-defence cases in process and through the session | DEP-3 |
| DEP-6 | 4 | Dead cards fixed or reprinted, the Scan rule, ABYS text rendered from the spec tuples, deploy depth charged, the surface loops decided on ladder evidence (§7.6-7.8, §3.6) | `src/engine/depths.py`, `src/cards/depths/**` | per-card behavior tests; every card's text names its keywords and mechanic | DEP-4 |
| DEP-7 ∥ | 4 | The client plays every card type with a host or target, shows real costs (a `serialize_card` override), shows refusals, draws Doctrines and attachments; board tiles inspectable (§7.10) | Depths frontend files, `src/server/modes/depths_mode.py` | session test with one card of each type; vitest | DEP-5 |
| DEP-8 | 5 | The forward-model check and one legal-actions function (§7.15) for the client and the bot; RNG on the state; fork test; registry | new `src/engine/depths_actions.py`, `src/engine/depths_turn.py` (RNG), `src/ai/depths/registry.py` | differential over a few hundred positions; property test; fork test | DEP-6, DEP-7 |
| DEP-9 ∥ | 5 | Legibility: log lines for both seats, phase names a player says, the standing sentences and "No active Doctrines" cut, an end screen naming the cause, the layout above the fold, faces to budget | Depths frontend files, `src/server/modes/depths_mode.py` (`log_line`) | a bot turn's deploys and attacks logged with numbers; walk and corpus; word budget | DEP-7, FE-1, PLAY-1 |
| DEP-10 | 6 | Port and the planner bot with the defender's exact reply and the scripted lines (§1.7); the bar | `src/ai/depths/*` | the bar | DEP-8, CORE-3, PUZ-dep |
| DEP-11 | 7 | Swap and pinnacle decks: `depths_adapter.py`, the tournament adapter's loop, `depths_wet_test.py`, `depths_demo.py`, `SUBS_wolfpack_lean` and the stale docs deleted; `DEPTHS_research_midrange` and the working ABYS decks offered; `/new-set`'s Depths step and `/rulebook`'s Depths lines repointed (§2.6) | those files, `src/cards/depths/**/decks.py`, `frontend/src/draft/depths.ts`, `src/server/modes/depths_mode.py`, `scripts/new_set/_adapters/depths_tournament_adapter.py`, `.claude/commands/{new-set,rulebook}.md` (Depths lines) | the bar met; every offered deck 40-60% with Hard on both seats | DEP-10 |
| DEP-12 | 8 | Wiki and introduction | `src/wiki/depths.py`, `frontend/src/draft/depths.ts` | wiki and intro checks | DEP-11, DEP-9, FE-2 |

**Finance**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| FIN-2 | 2 | One FINA card-factory module with one Dark Pool flag (`finance.md §7.5`) | `src/cards/finance/fina/*.py` | each of the 12 Dark Pool Orders stages and fires through the real turn loop | FIN-1 |
| FIN-3 ∥ | 2 | Multi-attack (§7.4) and the scaffolding removal (§5.2-5.4) | `src/engine/finance_{turn,combat}.py`, `src/engine/finance.py`, Finance frontend (attack selection) | three attackers all deal damage; one seeded game's event log identical before and after the scaffolding removal, ids renumbered (§2.1); vitest | FIN-1 |
| FIN-4 | 3 | The human block step and the response window (§7.2-7.3), list-of-dict blockers, refusal reasons from the engine, the human discard prompt | `src/server/modes/finance.py`, `src/engine/finance_turn.py`, Finance frontend (block panel, response window, discard) | server tests: the AI attacks and the prompt shows; a submitted block yields BLOCK_DECLARED; the response window opens with a non-empty stack; a refused play returns its reason | FIN-3, SRV-2 |
| FIN-5 | 4 | Board tiles show name and numbers (the `CardArt` position bug), Derivatives shown, one set of numbers everywhere, an unaffordable card gives its reason, the attack control reachable at 1024 wide, Escape closes the box, "TRADER — TRADER" fixed | Finance frontend files | vitest | FIN-4 |
| FIN-6 ∥ | 4 | Dead flags and cards (§7.6), the Order timing of §3.6, activated abilities (§7.8) | `src/engine/finance_turn.py`, `src/engine/finance.py`, `src/cards/finance/**` | a fire test per card through `run_turn`; a census that every `turn_data` write has a reader | FIN-4 |
| FIN-7 | 5 | `finance_actions.py` with `legal_actions` and `apply` (§7.11), RNG on the state, fork test, registry | new `src/engine/finance_actions.py`, `src/engine/finance_turn.py`, `src/ai/finance/registry.py` | property test; fork test | FIN-6 |
| FIN-8 ∥ | 5 | Feed lines from events for both seats, faces to budget, the ticker and scanlines deleted, phase-aware buttons ("Attack", "End turn") (§7.9, §7.16) | `src/server/modes/finance.py` (`log_line`), Finance frontend files | log test; walk and corpus; word budget | FIN-5, FE-1, PLAY-1 |
| FIN-9 | 6 | Port, the planner bot, the combat solver, the Dark Pool plans, FINA hints, effect features (§7.13, §7.15) | `src/ai/finance/*` | puzzles; differential; fork test | FIN-7, CORE-3, PUZ-fin |
| FIN-10 | 7 | The bar and the swap: `finance_adapter.py`, `finance_wet_test.py` and its 1,184-line test, the candidate decks and the old tournament deleted (§7.14, §7.18) | those files, `src/server/modes/finance.py` | the bar met; grep | FIN-9 |
| FIN-11 ∥ | 7 | Wiki and introduction | `src/wiki/finance.py`, `frontend/src/draft/finance.ts` | wiki and intro checks | FIN-8, FE-2 |
| FIN-12 | 9 | Decks to pinnacles; a deck choice for all 11 decks and a random first player on the Draft door | `src/cards/finance/**/decks.py`, `frontend/src/draft/finance.ts`, `src/server/routes/match.py` | every deck 40-60% with Hard on both seats | FIN-10 |

**Minecraft**

| Unit | W | Change | Files | Proof | Needs |
|---|---|---|---|---|---|
| MC-2 | 2 | Dead engine and card code (`minecraft.md §7.1`, without the server and `mode_adapter` parts); one effects module for the duplicated helpers (§5.8), their three `_damage_target` behaviors made one | `src/engine/minecraft.py`, `src/cards/minecraft/*.py`, `tests/test_minecraft_tcg.py` (shim callers) | grep; suite_diff, with the one intended behavior change named | MC-1 |
| MC-3 | 3 | Refusals true; live power, oil counters, both libraries, the opponent's hand size and gear sent and shown; `minecraft_exposed_targets` and `minecraft_combat.py` deleted (§7.4-7.5), and `/new-game`'s line naming `minecraft_combat.py` corrected | `src/engine/minecraft_turn.py`, `src/server/modes/mc.py`, `src/engine/mode_adapter.py` (`create_combat_manager`), `src/engine/minecraft_combat.py`, MC frontend files, `.claude/commands/new-game.md` | server test: a sick Worker returns "Worker is not ready"; vitest renders "Oil 3/5" and opponent armor | MC-2, SRV-2 |
| MC-4 | 4 | Fair blocking: several attackers in one declaration; a mob that blocked cannot block again that turn (§7.6) | `src/engine/minecraft.py`, MC frontend files | engine test: one Snow Golem cannot block two declarations; vitest | MC-3 |
| MC-5 | 5 | The card-target model (§7.8) | `src/engine/minecraft.py`, `src/cards/minecraft/*.py`, MC frontend (target flow) | `play_card` tests: Putrefy destroys a chosen mob; Fog Roll grants only to your own mob; a play with no legal target is refused with a reason | MC-4 |
| MC-6 | 6 | Token and gear keywords (§7.9) | `src/engine/pipeline/handlers/zone.py`, `src/engine/minecraft.py`, `src/cards/minecraft/*.py` | a behavior test per card named in §5.9 | MC-5 |
| MC-9 ∥ | 6 | `minecraft_legal_actions.py` (§7.12), RNG on the state, fork test, registry | new `src/engine/minecraft_legal_actions.py`, `src/server/modes/mc.py` (legal actions in `mode_state`), `src/engine/minecraft_turn.py` (RNG), `src/ai/minecraft/registry.py` | property test; a 20-game fuzz; fork test | MC-5 |
| MC-7 | 7 | The Phyrexia honesty pass (§7.10) | `src/cards/minecraft/phyrexia.py`, tests | per-card play tests | MC-6 |
| MC-10 ∥ | 7 | Combat model and solver with a differential test (§7.13) | `src/ai/minecraft/combat.py`, tests | the hand-built positions of §7.13; differential | MC-9 |
| MC-8 | 8 | Structured effects and rendered text for the 230 starter-deck cards; the flavor field (§7.11) | `src/cards/minecraft/*.py` | test: every served card's text is its rendered effects, with no placeholder, brace or quote | MC-7 |
| MC-11 ∥ | 8 | Port and the planner bot (§7.15); the bot's turn split around the human's block prompt (§7.16) | `src/ai/minecraft/*`, `src/engine/minecraft_turn.py` (split) | puzzles; Hard within budget; a test with a human-seat stub | MC-10, CORE-3, PUZ-mc |
| MC-12 | 9 | Mulligan keep table; the bar; swap: `minecraft_adapter.py`, the presets, `synergies.py`, `mc_wet_test.py` and its test, the capability harness and the `variant_tournament` MC path deleted (§7.17-7.18); `spice-pass`'s Minecraft references repointed (§2.6) | those files, `src/server/modes/mc.py`, `.claude/skills/spice-pass.md` (Minecraft lines) | the bar met; grep | MC-11 |
| MC-13 | 10 | Log and highlights for both seats, quiet faces, opponent biomes shown, the column preview honours keywords, the layout fits (§7.19-7.20) | MC frontend files, `src/server/modes/mc.py` (`log_line`) | log test; walk and corpus; word budget | MC-8, MC-12, FE-1, PLAY-1 |
| MC-14 ∥ | 10 | Wiki and introduction (§7.21-7.22) | `src/wiki/minecraft.py`, `frontend/src/draft/minecraft.ts` | wiki and intro checks | MC-8, FE-2 |
| MC-15 | 11 | Balance against the new bot and the documents (§7.23-7.24) | `src/cards/minecraft/*.py`, docs | every starter deck inside the agreed band with Hard on both seats | MC-12 |

---

## 5. What is not known, and what settles it

| Unknown | Why it matters | What settles it |
|---|---|---|
| Fork cost and coherence in the eight engines not probed (measured: Hearthstone 5-6 ms, MTG 8-9 ms) | sets each game's node budget and whether it needs its own fork | the fork test in each port unit; a game over 15 ms at turn 8 gets its own fork before its bot |
| Whether new Hard clears the bar in each game | the swap is gated on it | the ladder run in each game's bar unit |
| How much pairing narrows the interval | the seed count per game | the self-play floor in each Hard-bot unit |
| How many of the 22 newly visible test files fail, and why | each failure is a defect report | T1a-c list them as strict xfails; the owning game track fixes them |
| Whether zone gating (ENG-ZONE) breaks a card that relies on a hidden-zone query | about 4,000 MTG card closures | suite_diff over the full suite, every changed id named |
| What the reference machine is, and how slow the production box is under load | the Hard time budget (§1.4) is set on the reference machine | ask 9; one timed bot decision on the production box after the owner's next deploy |
| Whether a live Haiku call beats the bot anywhere | the owner asked for Haiku where needed; every note found no such decision | H-1's shadow and paired runs |
| Finance's open doubts (printed or remaining toughness for the threshold sweepers; whether a Dark Pool choice pauses the engine on the AI's turn; whether the client learns the staged card; a fourth Structure's cost) | rules a player meets | the tests of FIN-4 and FIN-6 |
| Whether the Yu-Gi-Oh board overflows the viewport at 1440×900 | a play-note guess | YGO-6's vitest at both sizes, then BROWSER-ygo |
| The MTG loyalty path (Ugin's +2 probably draws without gaining life) | a served card | MTG-6's Ugin behavior test |
| Why one Yu-Gi-Oh End Turn took over 30 s | a hang a player met | SRV-2's game-over fix and its Yu-Gi-Oh regression test; if the bot's turn itself is slow, the time is measured in YGO-10 |
| What "normal mechanics" means | scope of a redesign | ask 1 |
| Whether id values or string hashing change play in the engines other than Hearthstone (Hearthstone measured: no) | an engine that sorts or iterates by id would fail its replay test even with ids renumbered | each game's RNG unit's replay test, under two `PYTHONHASHSEED` values; a failure is fixed in that unit by a stable order |
| What redeal and replays cost per game | the Hard budget of §1.4 was estimated from Hearthstone alone | each port unit's fork and redeal tests record the cost; the budget table is re-set from them |
| Whether one search world picks lines that hold up in the others | determinization's strategy fusion; a line good only in the search world | CORE-3's fixture tests and each Hard-bot unit's puzzle pass; if replays often end early, the planner rotates the search world across re-plans |

## 6. Questions only the owner can answer

Each has the default the plan follows if he says nothing.

1. **"Normal mechanics."** Did you mean (a) mechanics that work as card players expect and as printed (choose attacks and blocks, targets, responses, your own mulligan and discards), (b) redesigning the six original games toward familiar mechanics, or (c) "a manual" with mechanics pages beside the wiki? And for Yu-Gi-Oh, one response link or the full chain? *Default: (a) and (c), no redesign of any game's own mechanic; one Yu-Gi-Oh response link.*
2. **Ultra.** Keep the "Ultra" tier that seats an external Claude Code or Codex agent (default model `claude-opus-4-7`) per AI seat? *Default: it leaves the Draft-door selector, which becomes Regular and Hard (FE-0). The "Watch Claude play" spectator (`src/server/spectator.py`, Watch page) keeps running for Pokémon, Hearthstone, Yu-Gi-Oh and MTG, so both launchers and those four `prompts/ultra_ai/<mode>.md` files stay until you say; only the retired SCP and Cats prompts go.*
3. **Haiku.** Confirm no live model call at launch, and provide an Anthropic API key with a Console spend limit for the offline hint pass and H-1's trial. *Default: no live calls; hints drafted by the building agents and checked by test; H-1 waits for a key.*
4. **Custom MTG fan sets** (`src/cards/custom/`, 19 sets, 137,462 source and about 46,000 test lines; not in `ALL_CARDS`; all 286 slice-N cards and 272 of the 283 text-mismatched cards). *Default: kept and untouched beyond DC-2b; off the Draft deck list where their cards do not work (MTG-4).*
5. **Beyond Kamigawa** (Yu-Gi-Oh, 14,899 lines with tests and scripts, unreachable from the door; you asked for it in 2026-05). *Default: its card code untouched; its tests that drive the engine modules YGO-2 deletes are moved to the played path in YGO-2 (§2.6); revisited after YGO-8.*
6. **Beyond Ravnica** (Pokémon, about 10,000 lines and 8 test files, unreachable from the door). *Default: untouched; revisited after PKM-10.*
7. **Retired SCP art** (`frontend/public/scp-art/`, 1,100 LFS images; 1 of 54 current cards uses one). *Default: kept; the 802-card manifest with no reader is deleted in SCP-1.*
8. **Rulebook PDFs and HTML** in `docs/rulebooks/` and `docs/cats_rulebook.*` (27.8 MB; served nowhere; several state rules the engines do not run). *Default: each is deleted when its game's wiki ships.*
9. **Where long ladder runs go.** A Hard bar run is about 400 games with one Hard seat, estimated at 1 to 3 CPU-hours per bar run (a guess from the fork cost). *Default: runs over 10 CPU-minutes use hetzner-gpu, which your notes call nearly idle; until you confirm, they run on this Mac at low priority, one at a time.*
10. **Your skills.** `/build-decks`, `/ng-plus`, `/ultra-loop` and `/brainstorm-variants` find a game through its `src/ai/<game>_adapter.py`, its bias presets, a wet-test harness and the old tournaments; `spice-pass`, `/llm-match`, `/rulebook`, `/new-set`, `/new-game` and `/card-fire-debug` name scripts the plan deletes (§2.6). Repoint each to the new bot layout and the ladder, or retire some? *Default: all repointed: the four discovery commands once in CATS-10 (registry first, legacy layout otherwise), the named scripts in the unit that deletes them, `/llm-match`'s harness rebased in CLK-7; `/rulebook` stops covering a game when its wiki ships.*

## 7. Risks

- **Search is slow on this engine.** A fork costs 5 to 9 ms where the published bots ran 10,000 simulations in a second. The plan budgets in hundreds of nodes, plans a turn once and re-plans only on surprise. If a game's Hard bot cannot clear the bar inside the time budget, the fallback is a cheaper game-specific fork, not a deeper search.
- **Ladder runs cost CPU-hours on a shared, loaded machine** (load averages 17 to 157 during this run). Without ask 9, bar runs queue behind each other and slow the program.
- **Decision points out of async turn managers.** Hearthstone, Pokémon, Minecraft and SCP run whole turns inside async loops. Cutting them into decisions touches the human path. Each cut keeps the server tests green and goes through the one `apply`.
- **Pairing breaks until a game's RNG moves.** Legacy bots draw from the global `random` that also shuffles. Bar verdicts count only after the game's RNG unit (ENG-RNG and the per-game RNG units).
- **Newly visible tests will fail** in unknown numbers (22 files have never run). Each failure is a defect report, not a reason to roll back.
- **Zone gating is engine-wide.** ENG-ZONE could change MTG cards that read hidden zones. Its proof names every changed test.
- **Two rewrites.** Cats and Clankers run a new core beside the old engine for one to four waves. The switch and the deletion happen in one unit per game (CATS-5, CLK-7), so two engines never serve players at once.
- **Long tracks.** Yu-Gi-Oh, Clankers and Minecraft run to waves 11 and 12. Their human-path fixes land early (waves 2 to 6), so players meet fewer breaks long before their bots swap.
- **A puzzle file written to fit its bot.** The PUZ units are written in wave 2, from the notes, by agents that build no bot units.
- **Wrong offline hints.** A Haiku or agent hint can be wrong; each `role` claim is checked against the card's emitted events, and a stale entry fails a test.
- **The main checkout's resets.** Parallel worktree agents reset the main checkout; every unit commits its milestones in its own worktree.
- **The owner does not playtest for defects.** Every claim of "working" rests on the walk, the corpus renders, the word gate and the end-of-track browser pass, not on his play.
- **Determinization costs strength.** Searching re-dealt worlds instead of the true game is honest but blinder. The only legacy bot the notes found reading hidden cards is Cats Hard (CATS-7); a legacy bot that cheats makes the bar harder to pass, never easier. Lines planned in one world and replayed in others can favour moves that only work in the search world; §5 names the check.
- **Replay checks hide id-order dependence only if ids are renumbered consistently.** A renumbering that differs between the two sides (for example from a different first-appearance order) would show a false difference; the helper renumbers in one canonical traversal (players by seat, then zones by name, then objects by zone order) and has its own test.
- **The owner's tools change under him.** Ten skills and the spectator reach code the plan deletes. §2.6 and `tests/test_tool_paths.py` keep them working; a skill whose purpose ends with the legacy bots is his call (ask 10).
- **Balance numbers from before this program are void.** Every recorded win rate in the docs was measured with bots that could not block, read hidden hands or hit dead effects. Deck work waits for each game's new Hard bot.


## 8. Revisions after the critics

Each point the two critics made, and what changed. The critics' output reached this seat cut short; the points below are every one it holds, read with the critics' probe files in `scratchpad/hd/critic-bot/` and `scratchpad/hd/critic-teardown-player/`.

| Critic's point | Verdict | What changed |
|---|---|---|
| Bot 1. Forks carry the hidden future: a fork of a seeded MTG game holds both seats' true top-5 library cards and the next 3 `state._rng` draws, and §1.4 determinized only the opponent's hand "when it matters", so every bot cheats by construction; "re-plan only on surprise" hides it | Right | `GamePort.redeal` and `fork_for_seat` (§1.3); every planner fork is re-dealt from the seat's view, own library order and RNG included (§1.4 step 0); lines execute only to their first chance action (§1.4 step 5); redeal tests per port (§1.3), same-view-same-choice and import checks in CORE-3, CORE-1's tests in wave 1, CATS-7's test widened |
| Bot 2. Bar criterion 2 cannot be passed in most games (MTG: all 92 deck-seat checks pass with probability 1.3 × 10⁻⁸ for a 60% bot) and mixes deck strength into bot strength | Right | Criterion 2 is now a paired per-deck test with Holm correction (§1.10); CORE-2 tests it on planted cases |
| Bot 3. The budget table never says how worlds share nodes | Right | Nodes are counted across worlds: search in one world, replay the best lines in the rest at about one fork per line and world; new presets and time estimates from the critic's Hearthstone numbers (§1.4) |
| Bot (probe). A server-attached `Game` cannot be forked: the session's pending future fails to pickle, and without it the session is copied along | Right | The fork cuts every server attachment (§1.3); CORE-1 and each port's fork test fork a game held by a live session |
| Bot (probe). Weight tuning by coordinate search over game results costs about 1,100 games per candidate at a 3-point step; a live Haiku call cannot be judged by game share | Right | Weights are fitted by regression on positions, then confirmed by one ladder run (§1.5); H-1 judges the call at the decision with paired playouts plus a no-harm run (§1.9) |
| Teardown 1. Byte-identical and same-digest proofs cannot pass: ids come from `uuid4` with no seed; SRV-1's snapshot covered only the start and three actions | Right | Every comparison renumbers ids and runs in a fixed-hash subprocess (§2.1), measured sound on Hearthstone; SRV-1 records every decision point of a whole seeded game per mode for both viewers, under coverage of every moved line, with fixtures for branches no seed reaches (§4.4, `wave-1/SRV-1.md`) |
| Teardown 2a. The "Watch Claude play" spectator loads `prompts/ultra_ai/<mode>.md` for Pokémon, Hearthstone, Yu-Gi-Oh and MTG; PKM-9, YGO-11 and HS-13 deleted three of them | Right | Those prompts and both launchers stay (ask 2); the deletions are struck from PKM-9, YGO-11, HS-13 and MTG-13; `tests/test_tool_paths.py` checks the spectator's modes |
| Teardown 2b. Ten repo skills call scripts and modules the plan deletes | Right | §2.6 names each and its owning unit; the four discovery commands are rewritten once in CATS-10, so later swaps need no command edits; HS-1 keeps `play_hearthstone.py`; T1a corrects `/card-fire-debug`; ask 10 |
| Teardown 2c. The Beyond Kamigawa tests drive the modules YGO-2 deletes | Right, and wider than "chain cases": `test_beyond_kamigawa_depth.py:36` imports the spell manager at module level, so all 13 of its tests would go | YGO-2 ports the 7 spell-manager tests and rewrites or deletes the 2 chain cases by id; ask 5's default updated |
| Teardown 3. The wiki check would pass cards whose text is false: a test "registered by card name" says nothing about the text | Right | Tests are keyed by definition and a hash of the printed text, name the sentences they prove, and meet a verb floor checked on state (§3.5); FE-2 plants five faults |
| Teardown 4. Two waves had a file collision or a dependency inside the wave | Right | SCP-5 needed PLAY-1 in W4 (SCP-5 moved to W5); T3 needed every track while sharing W11 and `tests/**` with three of them (T3 moved to W12). Found while revising: YGO-1 and SRV-1 both needed `src/server/modes/ygo.py` in W1 (YGO-1 joined YGO-3), HS-13 and MC-12 would have edited the same commands in W9 (one rewrite in CATS-10 instead), and MC-13 and MC-14 shared `draft/minecraft.ts` (§4.2 now keeps board units off `draft/<game>.ts`) |

### Held against the critics

- **Criterion 1 stays at a 60% point estimate with a 55% lower bound.** The critic's arithmetic shows a bot whose true share is 60% passes only half the time. That is the intent: the bar asks for a clear margin, not a tie at 60. The one change is a single pre-declared extension to 400 pairs for runs that land between 58% and 60%.
- **The game count is not raised to prove strength on every deck.** At 400 games the new criterion 2 can only catch a clear per-deck regression; proving per-deck strength would need about 50 games per deck (about 2,300 for MTG's 46). Per-deck play quality is carried by the puzzle files instead, and MTG-4 cuts MTG's Draft list to a short set of working decks.
- **Ids are not seeded.** The critic asked how ids are made comparable, not how they are made deterministic. Renumbering in the comparison is enough where play does not depend on id values (measured on Hearthstone). Seeding `new_id` (one edit in `types.py`) would not remove the need: forks draw ids from the same source, so a game's later ids would depend on how much its bot searched, and raw ids would still differ between runs with different budgets. An engine whose replay fails under renumbering is fixed in its own RNG unit by a stable order.
