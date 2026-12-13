# CORE-3: The turn planner, the hidden-card sampler and the evaluation; a self-play floor that measures something; `GamePort.facts`

Wave 3. Needs CORE-1 (wave 1) and CORE-2 (wave 2), both merged. It runs beside ENG-RNG, SCP-4 and the other wave-3 units and shares no file with them: PLAN §4.3 gives CORE-3 all of `src/ai/core/*` this wave. Later units that build on it:

- CATS-6 and CATS-7 seat the first planner bots. CATS-7's Hard bot is rollouts over 32 dealt worlds.
- SCP-6, SCP-7, HS-9, PKM-8, YGO-10, MTG-9, CLK-B1, DEP-10, FIN-9 and MC-11 each write a port and a bot on this planner. PKM-8 and SCP-6 fill `facts`.
- No unit edits `src/ai/core` after this wave. §4.3 says: "ports read it; a port that needs a wider core type says so in its report, and the coordinator assigns the edit". So what those ports need from the core is built here, once.

Plan: `docs/draft-door/PLAN.md` §1.3 to §1.5 and §4.6 row CORE-3. Brief written 2026-12-13. Every line number below was read at `2851400b8` (hd-bots with wave 2 merged).

## Goal

The owner asked for a good non-LLM bot per game, built on how each game is played well. His standing word is to tune on Hard against optimal play and to judge on evidence. Waves 1 and 2 built the fork, the redeal from a seat's view, the seeds, the budgets and the ladder. Nothing in the core decides a move yet. This unit builds the one search that every new bot in the ten games will run (PLAN §1.4), the evaluation it scores with (§1.5) and the hidden-card sampler (§1.2). It proves them on a small card game written in the tests, and it fixes two faults wave 2 found in the core.

When it is done, a caller sees this:

- `PlannerBot(seat, evaluate, budget, rng, ...)` answers `decide(game, decision, port)`, the call `bench.play_port` makes. A port unit can seat a planner bot on the ladder with no search code of its own.
- On its own turn the bot takes a lethal line when that line wins in every world it dealt. Otherwise it plays the line with the best mean score over `budget.worlds` worlds, up to and including the line's first chance action (a draw, a search, a reveal, a random pick), and then plans again.
- It cannot read a hidden card. Every copy it searches is dealt from the seat's own view, and two true games that the seat cannot tell apart get the same move.
- The same seed gives the same move in any process. No clock decides a move unless the server passes one.
- `LinearEval` scores a position from per-game features, with weights read from JSON. `sample_world` deals a seat's unseen cards from its public list, for ports whose game is not on the shared engine.
- `GamePort.facts` lets a game's own numbers count in `state_digest`: Pokémon damage counters and Energy, SCP credits, AP and heat. The planner then never merges two positions that differ only in them.
- A self-play floor run on the ladder plays two different games per pair whenever the bot draws on its seed. Today it plays one game twice, so the share is 0.5 with an interval of width 0, for any bot (CORE-2).
- No game plays differently. No recording changes.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.2: the `planner.py`, `determinize.py`, `evaluate.py` and `bench.py` rows, and the `bot.py` row (`decide(game, decision, port)`).
  - §1.3 whole, `facts` included.
  - §1.4 whole, and §1.5.
  - §1.10 "The harness", and the paragraph after "Why 200 pairs" (the self-play floor).
  - §2.1, §4.2, the §4.3 row `src/ai/core/*`, and §4.6 row CORE-3 (line 544).
  - §4.9 items 26, 129 and 130 (lines 835, 938 and 939).
  - §5, the last row (strategy fusion). §7, the risks "Determinization costs strength" and "Replay checks hide id-order dependence" (lines 1003-1004). §8, the row "Bot 1" (line 1024).
- `docs/draft-door/ai-core.md` §7.1 to §7.6. `docs/draft-door/research/search.md` §1.1, §1.4 and §6 items 1 and 2 (an own-turn planner with transpositions merged and a cap on states, not on time).
- Reports:
  - `wave-1/reports/CORE-1.md` whole: what the core gives, the renumbering choices and the measured fork costs.
  - `wave-2/reports/CORE-2.md`: "The registry contract as built", "Choices the brief left open", Proof 9 and "Breaks met".
  - `wave-2/reports/INTEGRATION.md`: the "CORE-3" section (lines 202-205), and the items at line 365 (PUZ-pkm) and line 386 (SCP-3).
  - `wave-2/reports/PUZ-pkm.md` line 205: `state_digest` misses damage counters and Energy.
  - `wave-2/reports/SCP-3.md` line 377. Also `src/engine/scp_actions.py:371-385` (`state_facts`) and `tests/test_scp_actions.py:138-139` (`scp_digest`).
  - `wave-2/reports/T2.md` lines 61-66: the one `renumber`, which the recorder imports.
- `docs/draft-door/wave-2/PUZ-schema.md` line 57 (the decision kinds the puzzle files use) and line 123 (the normalized action shape: the core's `Action` fields plus `attackers` and `blocks`).
- `docs/draft-door/games/cats.md` §7 unit 8 (line 282): the Cats core is "frozen state, `legal_actions(state, player)`, `apply(state, action)`". It is not on the shared `Game` engine.
- The core, at `2851400b8`:
  - `src/ai/core/port.py` whole (118 lines): `DecisionKind` at :20, `Action` at :36-54, `GamePort` at :94-118.
  - `src/ai/core/fork.py` whole (280 lines): `fork` at :87-88, `fork_for_seat` at :91-94, `redeal_pools` at :97-124 (its sort at :119), `game_ids` at :127-130, `renumber` at :133-172, `state_digest` at :209-226.
  - `src/ai/core/bench.py` whole (440 lines): the seed paragraph of the docstring at :23-29, `RandomLegal` at :127-138, `play_port` at :145-171, `_play_one` at :227-249 (the bot seeds at :231).
  - `src/ai/core/budget.py` (the `REGULAR` and `HARD` presets) and `src/ai/core/seeds.py`.
  - `tests/ai/core/` whole. In particular: the AST scan for the global `random` (`test_seeds.py:32-42`, which reads every file in `src/ai/core/`); the import rule (`test_fork.py:107-111`); the same-view redeal test (`test_redeal.py:48-65`); the SCP mirror test and its comment (`test_bench.py:174-186`); and the pile toy with its `PileRegistry` (`test_bench.py:228-301`).
  - `src/ai/scp/registry.py`: the one real registry. Its factories ignore the bot seed (`_legacy`, :38-39).

## Files you own

- New: `src/ai/core/planner.py`, `src/ai/core/determinize.py`, `src/ai/core/evaluate.py`.
- `src/ai/core/bench.py`, `src/ai/core/fork.py`, `src/ai/core/port.py`.
- `src/ai/core/__init__.py` and `src/ai/core/budget.py`. They are not in the plan's row, but §4.3 gives this unit all of `src/ai/core/*`. Touch them only to export `fork_world` and to add a budget helper if you want one.
- `scripts/ladder.py`, only if a flag changes. None is expected.
- `tests/ai/core/*`:
  - Edits to existing files: only the mirror test's comment in `test_bench.py`, and a test you add beside an existing one.
  - New files. Suggested names: `tests/ai/core/duel.py` (the fixture game, its port, its evaluation and its registry; not a test file), `tests/ai/core/duel_weights.json`, `test_planner.py`, `test_planner_bot.py`, `test_determinize.py`, `test_evaluate.py` and `test_digest_facts.py`. `tests/conftest.py` marks everything under `ai/core/**` as `shared` (`:43`), so no rule is needed.

## Do not touch

- `src/ai/scp/*`. No unit owns it in wave 3, and SCP-6 takes it in wave 4. Your bench change must leave `src/ai/scp/registry.py` working unchanged.
- `src/engine/**`, `src/server/**`, `src/ai/__init__.py` and every `src/ai/*_adapter.py`.
- `tests/ai/<game>/*` (each game track's puzzle file and loader) and `tests/test_scp_actions.py`. `scp_digest` is the SCP track's; SCP-6 moves SCP onto `facts`.
- `tests/server/*`, `tests/fixtures/**`, `tests/conftest.py`, `pytest.ini`, `scripts/ci_quick.sh` and `requirements-server.txt`. Add no dependency.

## The shapes

Write these first, in the module docstrings, because ten ports will follow them. A name marked "suggested" is yours to change. The behavior is the contract.

### `port.py`

- **`GamePort.facts(game) -> dict`** (PLAN §1.3). It holds the game's own state that `state_digest` cannot read from objects and zones, as JSON values only: dicts with string keys, lists, strings, numbers, booleans and None. It returns `{}` when there is none. A game that is not on the shared engine puts its whole position here.
- **`Action` gains three fields.** Each has a default and goes after the existing fields, so every call that builds an `Action` today stays valid (the pile toy builds them positionally):
  - `chance: bool = False`. The action draws, searches, reveals, flips a coin or picks at random, so what follows it depends on something the seat cannot see yet. A plan is executed up to and including its first such action (§1.4 step 5). The port sets it in `legal`.
  - `attackers: tuple[str, ...] = ()` and `blocks: tuple[tuple[str, str], ...] = ()`, each pair being (blocker id, attacker id). Neither is in the plan's row. PUZ-schema line 123 already names both as part of the normalized action that a bot's choice maps to. Five combat ports need them (MTG-9, CLK-B1, FIN-9, DEP-10, MC-11), and no unit owns `port.py` after this wave.
- **Keep `DecisionKind` as it is.** Three puzzle loaders read `get_args(DecisionKind)`: `tests/ai/{hearthstone,pokemon,yugioh}/puzzle_setup.py`.

### `fork.py`

- **`state_digest(game, facts=None) -> str`.**
  - With `facts` None or `{}`, it returns exactly what it returns today. The ten puzzle tests and the core tests call it with one argument.
  - With facts, it is the sha256 of the canonical JSON of one renumbered value: the players' ids in seat order first, then today's value, then `facts`.
  - It renumbers all of that in one `renumber` walk. A player id inside facts then gets its seat's number (`#1`, `#2`), and an object id the number of its first appearance after the players.
  - Renumbering facts in a walk of their own collapses seats. `scp_digest` does that (`tests/test_scp_actions.py:139`). Measured while writing this brief, `renumber({"active_player": P1, ...})` and `renumber({"active_player": P2, ...})` give the same value, `"#1"` in both. The same holds in a facts dict that also names both players' zones.
  - A game that is not on the shared engine has no `state.zones`. The Cats core (CATS-4) and the Clankers core (CLK-3) are such games. It is hashed from its facts alone, as canonical JSON with no renumbering, and its port keeps raw ids out of its facts.
  - Facts that are not JSON values raise a `TypeError` from `json.dumps`. Let it surface.
- **`fork_world(world) -> world`**, a suggested name. It is a fork of a game that `fork_for_seat` or `fork_world` made, and it raises `ValueError` on any other game. It is how the planner copies a position inside a world.
  - A beam needs copies of positions inside one world. Re-dealing each node with `fork_for_seat` would put each node in a different world.
  - How a copy is marked is yours to choose. An attribute the copy carries through the pickle round trip is enough. The mark must not change `state_digest`, `game_ids` or what `fork` copies.
  - `fork_for_seat` keeps its signature and its return type, the re-dealt game, and marks that game.
- **`redeal_pools` sorts pooled cards by name, then by id.** Today `fork.py:119` sorts by name alone.
  - Python's sort is stable, so cards with the same name keep their true order. Two true states that differ only in the order of two same-named hidden cards then deal worlds with different ids in each place.
  - Probed while writing this brief: world A's library was `['b2', 's1', 'b1']`, world B's was `['b1', 's1', 'b2']`, and the digests were equal.
  - The ids in a pool are the same set in every true state of one game, so with the id in the key, the deal depends only on the view and `rng`.
- **No change** to `renumber`, `game_ids`, `fork` and `closure_census`. `tests/server/snapshot_recorder.py:173` and `tests/server/test_client_state_snapshots.py:44-80` import `renumber`, and every recording rests on it.

### `determinize.py`

- **`sample_world(view, known_lists, rng) -> dict[str, list[str]]`.** It reads only the `View` and imports nothing from `src.engine`. A port that calls it puts two keys in its view:
  - `view.data["seen"]`: seat → the names of that seat's cards that the viewer can see, or has seen in a place it still knows.
  - `view.data["hidden"]`: seat → how many of that seat's cards are hidden from the viewer.
- **The deal.** For each seat, in the order of `known_lists`, it takes the list minus the seen cards, as multisets, sorts the result by name and shuffles it with `rng`. It never orders seats by id: a `View` sorts its keys, and seat ids are uuids.
- **Errors.** It raises `ValueError`, naming the seat and the counts, when a seat's seen cards are not part of its list or when the unseen count is not `hidden[seat]`.
- **Who calls it.** A port whose game is not on the shared engine writes its own `redeal` (§1.3), and this is the shared part of it. Ports on the shared engine call `redeal_pools`.

### `evaluate.py`

- **`LinearEval(features, weights)`.** `features` maps a name to `f(game, seat) -> float`, and `weights` maps a name to a float. The two key sets must be equal. Otherwise it raises `ValueError` naming the missing keys and the extra ones.
- **`__call__(game, seat)`** is Σ weight × feature, summed in the features' order. **`vector(game, seat) -> dict[str, float]`** returns the feature values; the fit of §1.5 reads them.
- **`LinearEval.load(path, features, plan="default")`** reads `{"weights": {"default": {...}, "<deck plan>": {...}}, "fit": {...}}`. `"fit"` is optional and free-form: the seed list and the count of positions (§1.5). Any other top-level key, or a plan the file lacks, raises `ValueError`.

### `planner.py`

- **`WIN = 1e9`; a loss scores `-WIN`.** §1.4 says ±∞. A finite value keeps a mean over worlds a number when a line wins in one world and loses in another. An evaluation must stay far below `WIN`.
- **`Plan`**, a frozen dataclass:
  - `line`: the chosen actions.
  - `execute`: the prefix of `line` up to and including its first `chance` action, or all of `line` if it has none.
  - `score`, `lethal: bool` and `refused_lethal`: the lethal-pass line that did not win in every world, or None.
  - The counts: `search_nodes` (copies in world 1), `replay_copies`, `worlds` (deals), `merged` and `replays_ended_early`.
- **`plan_turn(game, seat, port, evaluate, budget, rng, *, threat=None, prior=None, deadline=None) -> Plan`.**
- **`choose(game, decision, port, evaluate, budget, rng, *, threat=None, solver=None, deadline=None) -> Action`.**
- **`PlannerBot(seat, evaluate, budget, rng, *, threat=None, prior=None, solvers=None, turn=None, clock=None)`.** It has `decide(game, decision, port) -> Action` and a `record` of the plans it made (turn, budget given, `Plan`).
- **The parameters:**
  - `evaluate` is any `(game, seat) -> float`. `LinearEval` is one. A rollout to the end with a policy is another, and CATS-7 writes it with `fork_world`. Copies an evaluation makes are its own and are not in the plan's counts.
  - `threat` is `(game, seat) -> float`, the opponent's best reply next turn (§1.4 step 4). It defaults to 0.
  - `prior` is `(game, seat, action) -> float`, read on the parent position without a copy. With no prior, children go in `port.legal`'s order and each is scored after its one apply (§1.4 step 2's default).
  - `deadline` is a zero-argument function that returns True once time is up. Only the server passes one.
- **Reading the true game.** The planner reads the true game only through `port.decision`, `port.legal` at the seat's own decision (a seat knows what it may do), `turn(game)` and `fork_for_seat`. It never calls `port.apply` on the true game: the caller applies what `decide` returns.

**How `plan_turn` behaves** (PLAN §1.4, made exact):

0. **Worlds.** If the seat has one enabled action, return it and deal no world. Otherwise draw `budget.worlds` seeds from `rng` and deal world k with `fork_for_seat(game, seat, port, bot_rng(seed_k))`. World 1 is the search world.
1. **Lethal pass.** This is a depth-first search in world 1 over the seat's decisions, children in prior order or else `legal` order.
   - Each child is one copy (`fork_world`, then `port.apply`). The pass makes at most `budget.search_nodes // 4` copies and stops at the first child whose `port.outcome` names the seat as winner.
   - That line is replayed in every other world: one copy of the world, then the line's actions in order.
   - If it wins in all of them, return it with `lethal=True` and run no beam.
   - If it does not, keep it as `refused_lethal` and go on. A kill that needs a lucky draw is not lethal.
2. **Beam in world 1**, with the copies the lethal pass left of `budget.search_nodes`.
   - Go depth by depth. Expand each kept line in rank order and its children in prior order, or else `legal` order. Each child costs one copy.
   - Merge children by `state_digest(child, port.facts(child))`, keeping the first one reached. A merged child still cost its copy; count it in `merged`.
   - A line ends when the game is over or when the decision passes to another seat. A position scores `WIN` or `-WIN` by `port.outcome`, else `evaluate − threat`.
   - Keep the best `budget.beam` open lines at each depth.
   - Stop when world 1 has used `budget.search_nodes` copies, lethal pass included, or when no open line is left. Lines still open at that point are scored where they stand.
   - An action that `legal` listed as enabled and `apply` refuses is a port bug: raise, naming the action and the reason.
3. **Replay.** Replay the best `budget.replay_lines` lines, ended or open, in every other world: one `fork_world` of the world, then the actions in order.
   - A replay stops at an action that is not among the enabled actions at that world's decision, at an action `apply` refuses, or where the decision leaves the seat. Score the position it reached, and count each early stop in `replays_ended_early`.
4. **Score and choose.** A line's score is its mean over world 1 and every world it was replayed in. Only replayed lines are candidates. When `worlds` is 1, the best line in world 1 is the choice.
   - A tie goes to the line whose actions come earlier in `legal` order, depth by depth.
   - No ordering in the planner compares raw ids or iterates a set. The engine's ids come from `uuid4` (`src/engine/types.py:17-18`), and so must the fixture's, so a tie broken by id would differ between processes.
5. **Execute.** `execute` is the line up to and including its first `chance` action.
- **The deadline.** `deadline()` is checked before each copy. Once it is true, the planner stops searching and replaying and decides from what it has. If no child was made, it plays the first enabled action in prior or `legal` order. The planner never reads a clock itself: no `import time`.

**Copies a plan makes.** `budget.worlds` deals. Exactly `budget.search_nodes` copies in world 1 whenever the turn has that many children to make. One copy per replayed line per other world: `budget.replay_lines × (budget.worlds − 1)` when that many lines exist, plus `budget.worlds − 1` for a refused lethal line. That is §1.4's "Forks per plan, all worlds" (105 at Regular, 298 at Hard), with the deals and a refused lethal counted apart. `Plan` reports each count.

**`choose`.**

- One enabled option: return it, with no copy made.
- With a `solver`: return `solver(world, decision, port)` on world 1. That is one deal, and the solver sees only a dealt world.
- Otherwise: each enabled option in each world costs one copy, an apply and a score. The best mean wins, and a tie goes to the option earlier in `legal` order. That is options × worlds copies, plus the deals.

**`PlannerBot.decide`.**

- **The queue.** If the next queued action is among the enabled actions at this decision, pop it and return it. The queue is dropped when the turn changes (`turn(game)`, by default `game.state.turn_number`, as `play_port` reads it).
- **A new decision.** At a `main` decision, plan with `plan_turn` and queue its `execute`. At any other kind, use `choose`, with `solvers[decision.kind]` when one is given. When the queue empties after a chance action, the seat's next decision plans again.
- **The cap on re-plans** (§1.4 step 5). Let N(b) be `b.search_nodes + b.replay_lines × (b.worlds − 1)`. The plans of one turn share a cap of 2 × N(budget). A re-plan's `search_nodes` is what is left of that cap once its replays are set aside, and never fewer than `REGULAR.search_nodes`. `choose` calls do not count against the cap.
- **The clock** (the server only). With a `clock`, each plan's deadline is `clock() − start ≥ budget.wall_ceiling_s`. Measured runs pass none.

### `bench.py`: bot seeds by slot

- Today the bot in seat s gets `seed_for(run_seed, f"{matchup}:seat{s}", index)` (`:231`). So one label on both seats plays the two games of a pair as one game.
- After: bot A gets `seed_for(run_seed, f"{matchup}:a", index)` in both games of its pair, and bot B gets `...:b`. A game record's `bot_seeds` still lists the seeds by seat.
- In a self-play run, seat 0 then holds A's seed in game 0 and B's in game 1, so the two games differ whenever the bot draws on its seed.
- A deal and a bot seed still never depend on a bot label.
- Why by slot and not by game: each bot keeps one stream of luck across the two seats of its pair, as the deal is kept, so a pair differs by the seat alone. Keying by game would also fix the floor. This brief chooses the slot.
- Rewrite the docstring's seed paragraph (`:23-29`) to match. Add that a bot that draws nothing on its seed, such as SCP's legacy tiers, still plays both games of a pair identically, as it should. Its floor is read from its run against another rung.

### The fixture game (`tests/ai/core/duel.py`, a suggested name)

A small two-seat card game written for these tests. It uses the shared engine's state shape, so `game_ids`, `state_digest` and `redeal_pools` work on it unchanged:

- **State.**
  - `game.state.players`, in seat order, each with `life`, `armor` and `counters`.
  - `game.state.zones`: `hand_<id>`, `library_<id>`, `graveyard_<id>` and `battlefield`, each with `type` and `objects`.
  - `game.state.objects`, each with `name`, `owner`, `zone` and a `state` holding `damage`, `counters` and `tapped`.
  - `state.interceptors = {}`, `state.event_log` with one entry per applied action, `state.turn_number`, `state.rng_seed` and `state._rng`.
  - Ids come from `uuid4`.
- **Energy** lives outside objects and zones (for example `game.energy[seat]`), and the port's `facts` reports it. That is the Pokémon and SCP case in miniature: without facts, the digest cannot see it.
- **Rules, as a starting point.** Change any number a proof needs, and say so.
  - Each seat has 10 life and a 12-card library from a fixed list. It holds 3 cards at the start and draws 1 at the start of its own turn. Its energy refills to min(turn, 3).
  - Bolt costs 1 energy and deals 3 damage to the opponent. Spark costs 0 and deals 1; Ember costs 0 and deals 1, a second card with Spark's effect, so a tie between different cards can occur.
  - Scout costs 1 and draws a card. It is a `chance` action.
  - Grunt costs 2 and enters the battlefield. At the start of its controller's turn it deals 1 to the opponent.
  - End passes the turn. After End, a seat holding more than 5 cards faces a `choice` decision: which card to discard. That exercises `choose`, and a line that spans two decision kinds.
  - A seat at 0 life loses.
- **Port.**
  - `decision`, and `legal`: enabled plays, disabled ones with a reason such as "needs 1 energy", listed in hand order, then End. That order does not depend on id values.
  - `apply`: it refuses what is not enabled, with a reason.
  - `view`: own hand names; both boards, life totals, energy, graveyards, and hand and library sizes; `seen` and `hidden` for `sample_world`.
  - `outcome`, `known_lists`, and `redeal` with `redeal_pools` over the seat's own library and over the opponent's hand with library.
  - `facts`: energy, and whose turn it is.
- **Evaluation.** `LinearEval.load(".../duel_weights.json", features)`, with features such as the life difference, cards in hand, Grunts on the board and energy. The threat is the opponent's Grunt count.
- **A position builder** sets a position from data: hands, libraries in order, life, energy and turn. Each test then states its position plainly.
- **A registry** in `PileRegistry`'s form (`test_bench.py:269-301`), with `BOTS` holding `random` (`RandomLegal`), `regular` and `hard` (`PlannerBot` with `REGULAR` and `HARD`), so `bench.run` can play it. It lives under `tests/`, so `scripts/ladder.py` cannot load it, and it should not.

## Change

Do the steps in this order. Commit each green step on its own.

0. **Reproduce at the base.** Keep each output in your scratch folder.
   - `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core`: 44 passed (CORE-2's report).
   - The floor, on the pile toy. Probed while writing this brief: `bench.run(PileRegistry, "random", "random", 30)` gave `{'share': 0.5, 'low': 0.5, 'high': 0.5, 'pairs': 30}`, and all 30 pairs held two games with one digest.
   - The redeal tie: two true states that differ only in the order of two same-named library cards give worlds with different ids in each place, and equal digests (the probe above).
   - The facts class: two Duel positions that differ only in energy have equal `state_digest(game)`. Run this once the fixture exists, against the base `fork.py`.
1. **The floor.** Key bot seeds by slot in `bench.py` and rewrite the docstring. Write the regression test, for example `test_a_random_legal_floor_run_has_an_interval_of_nonzero_width`: on the pile toy, `random` against `random` for 30 pairs has `high − low > 0`, and some pair's two games have different digests.
   - In `test_bench.py:184`, the mirror's comment gives the old reason. The SCP mirror still plays each pair as one game, because the legacy SCP bots draw nothing on their seed. Say that, and keep its assertions.
   - Show the regression test failing at the base and passing at your head.
2. **`port.py`**: `facts`, and the three `Action` fields, with a test that an `Action` with every field set survives `json.dumps(dataclasses.asdict(a))` and is hashable.
3. **`fork.py`**: `state_digest` with facts, `fork_world`, and the `(name, id)` sort, each with its tests (Proofs 4h and 4n). Export `fork_world` in `__init__.py`.
4. **`evaluate.py`** with `tests/ai/core/test_evaluate.py`.
5. **`determinize.py`** with `tests/ai/core/test_determinize.py`.
6. **The fixture game, its port, its weights and its registry.** Add a test that random-legal play on it always reaches an outcome or a cap, with no refused action.
7. **`planner.py`: `plan_turn` and `choose`**, with their tests.
8. **`PlannerBot`**, with its tests and the strength run.
9. **The mutation check** (Proof 5).

## Open items the planner gave this unit

Reproduce each first (step 0) and report the base result.

| Item (PLAN §4.9) | Found by | Here |
|---|---|---|
| 129: the self-play floor is degenerate under seat-keyed bot seeds | CORE-2 | Step 1; Proof 2 |
| 26: `state_digest` misses Pokémon damage counters and Energy | PUZ-pkm | `facts` and `state_digest(game, facts)` (step 3), shown on the fixture's energy. PKM-8 fills the Pokémon facts. Do not touch Pokémon code. |
| 130: port bots answer `decide(game, decision, port)` | CORE-2 | Keep that call. `PlannerBot` answers it. Also keep the other two choices CORE-2 made (its report, "Choices the brief left open"): a bot factory may return a function of the seat, and `play_port` takes `turn=`. |

Found while writing this brief:

- `redeal_pools` keeps the true order among same-named cards (above). Fix it in step 3.
- `scp_digest` renumbers SCP's facts in a walk of their own, so `active_player` is `#1` whoever it names (above). The file is the SCP track's. Report it for SCP-6; do not fix it.

## Proofs

Run every command from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The core's tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/core` passes whole, CORE-2's 21 bench tests and CORE-1's 23 included. Report the time. Aim to keep the whole directory under 2 minutes here; it took 23 s at the base.
2. **The floor regression test** fails at the base and passes at your head. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/ai/core/bench.py | git apply -R`, run the test, then `git checkout -- src/ai/core/bench.py`.
3. **SCP measures the same.** A scratch script runs `bench.run(bench.load("scp"), "legacy", "legacy-medium", 20)` at the base and at your head. The two JSONs are equal once `timing` and every game's `bot_seeds` are removed.
4. **The planner, on the fixture.** Each item is a named test.
   - a. **Lethal found when present.**
     - In a position where the seat's visible cards kill this turn (for example Bolt and Spark against 4 life), `plan_turn` returns `lethal=True`. Played through `play_port`, the seat wins in that turn.
     - Use a budget whose beam is 1, and an evaluation that favours Grunt, so the beam alone follows Grunt and misses the kill. Removing the lethal pass must fail this test (Proof 5).
   - b. **A lethal that needs one world's draw is refused.**
     - The kill exists only if Scout draws a Bolt. Pick the bot seed for which world 1's top library card is that Bolt, and assert it, so the test cannot pass for want of a lucky world.
     - Then `lethal` is False, `refused_lethal` is the Scout line, and `execute` stops at or before Scout.
   - c. **The plan spends exactly its budget.**
     - Wrap `fork_for_seat` and `fork_world` in counting spies where the planner looks them up.
     - In a position with no lethal and more children than `search_nodes`, at Regular and at Hard: deals = `budget.worlds`; world-1 copies = `budget.search_nodes`; replay copies = `budget.replay_lines × (budget.worlds − 1)`; the spies' total equals `Plan`'s counts.
     - On item b's position, the replay copies hold `budget.worlds − 1` more.
   - d. **Same seed, same choice.**
     - In one process, two calls with equal seeds return equal `Plan`s.
     - In two subprocesses with `PYTHONHASHSEED` 1 and 2 (the fixture's ids differ between them), build one position from one seed and plan with one bot seed. Each prints the labels of `execute` and the id-free `state_digest(game, facts)` of the true game after executing them. The outputs are equal.
     - Give the position ties between different cards, such as Spark and Ember. Then the mutation "ties broken by raw id" fails this test, and not by luck: report how many ties it holds.
   - e. **Two true states with the same view give the same choice.** This is the critic's test (§8 "Bot 1").
     - Make state B a `fork` of state A (the test may call `fork`). Permute the seat's own library, and swap a card between the opponent's hand and library, as `test_redeal.py:48-65` does.
     - Arrange it so that a cheater would choose differently: in A the seat's top card is the Bolt that kills after Scout; in B it is not.
     - Assert that the true digests differ and the views are equal. Then for 5 bot seeds, `plan_turn` gives equal `execute`, `line` and `score` (`line` too, once the redeal sorts by id). `choose` at the discard and a fresh `PlannerBot.decide` give equal actions too.
     - The mutation "the planner copies the true game with `fork`" must fail it.
   - f. **The planner never forks the true game.**
     - An AST check of `planner.py`: it imports `fork_for_seat`; it never imports or calls `fork`; it uses no `pickle`, `cloudpickle`, `copy` or `deepcopy`; it imports no `time`.
     - `fork_world` raises `ValueError` on a game that `fork_for_seat` did not make (the true game, or a plain `fork`).
     - An AST check of `determinize.py`: it imports nothing from `src.engine`.
   - g. **A line is executed only up to its first chance action.**
     - A plan whose best line holds Scout in the middle has `execute == line[:i + 1]`, where line[i] is the Scout.
     - Played through `play_port`, the `PlannerBot`'s `record` shows a second plan in the same turn after the Scout.
     - In a turn whose line holds no chance action, the record shows one plan and the whole line played.
   - h. **Facts count.** In `test_digest_facts.py`:
     - Two Duel positions that differ only in energy have different `state_digest(g, port.facts(g))`, and equal `state_digest(g)`.
     - Facts that name seat 0 and facts that name seat 1 (for example `{"active": <seat id>}`) give different digests.
     - A facts-only game (one with no `state.zones`) gives equal digests for equal facts and different ones for different facts.
     - `state_digest(g) == state_digest(g, {}) == state_digest(g, None)` on the MTG and Hearthstone tables of `conftest.py`.
   - i. **`choose`.** It spends options × worlds copies and discards the card the evaluation values least. With a solver, it returns the solver's answer after one deal and no other copy. With one enabled option, it deals nothing.
   - j. **The cap on re-plans.** With `HARD`, in a turn holding several Scouts, the first plan spends N(HARD) = 298 copies. Each re-plan's `search_nodes` follows the rule (what is left of 2 × N after its replays, and never fewer than 96), as read from `record`.
   - k. **The deadline.** A fake clock that jumps 1 s per call, with Regular's 1 s ceiling: the plan stops early, makes fewer copies, and still returns an enabled action. With no clock, patching `time.perf_counter`, `time.time` and `time.monotonic` to raise changes nothing.
   - l. **Strength, on the fixture.**
     - `bench.run(<duel registry>, "regular", "random", 10)`: zero errors and a paired share of at least 0.75. That threshold is a guess from the rules, because random-legal ends its turn at random. If it is not met, find out why before going on; do not lower the number.
     - Record a 50-pair run from your scratch folder in the report: the share and its interval, the ms per plan at p50 and p95 for Regular and Hard, and the share of replays that ended early. §5's last row asks for that last figure: if replays often end early, the planner rotates the search world.
   - m. **`sample_world` and `LinearEval`.**
     - `sample_world` deals exactly the list minus the seen cards. It is canonical: the same view and `rng` give the same deal, whatever order the seen cards come in. It raises on a count that does not match and on a card the list lacks.
     - `LinearEval` loads its plan, and raises on a missing weight, an extra weight, an unknown top-level key and a missing plan. `vector` and `__call__` agree.
   - n. **The redeal tie.** Two true states of one game that differ only in the order of two same-named hidden cards deal identical worlds, id for id. This test fails at the base (§4.2's form, on `src/ai/core/fork.py`).
5. **Each test fails when what it guards is removed.** Write `<scratch>/mutate.py`, as CORE-1 and CORE-2 did. It breaks one thing at a time, runs `tests/ai/core`, and restores the file with `git checkout -- <file>` (allowed here, as after a base run). Paste the condensed output, showing which tests failed for each mutation:
   - the planner copies with `fork` instead of `fork_for_seat`;
   - the lethal line is accepted without its replays;
   - the lethal pass is removed;
   - ties are broken by raw id;
   - `execute` is the whole line;
   - a copy goes uncounted;
   - children are not merged by digest;
   - facts are renumbered in their own walk;
   - bench seeds are keyed by seat again;
   - `redeal_pools` sorts by name alone.
6. **The core's rules still hold.** `test_seeds.py::test_core_never_calls_the_global_random` passes. It reads the three new files too, so draw only from the `rng` you are given. `test_fork.py::test_core_imports_no_server_code` and `test_bench.py::test_bench_imports_no_server_code` pass. Add the same subprocess check for `import src.ai.core.planner`.
7. **Lint.** `ruff check --select F --output-format concise src/ai/core tests/ai/core` reports nothing new against the base.
8. **suite_diff** (PLAN §2.1). The only differences are your new ids, all passed. No id changes outcome. `tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py` and the ten `tests/ai/<game>/test_puzzles.py` keep their base outcomes.

## What must not change

- How any game plays and what the server sends. This unit touches no engine, server or card file.
- `renumber`, `game_ids`, `fork` and `closure_census`. Also `redeal_pools`' signature, `fork_for_seat`'s signature and return type, and `state_digest(game)` called with one argument.
- `DecisionKind`'s nine members. Every existing field of `Decision`, `Action`, `Result`, `Outcome` and `View`, and their order.
- The registry contract and the result JSON's keys (CORE-2's report), `play_port`'s signature and `RandomLegal`. SCP's results, but for `bot_seeds` (Proof 3).
- The core's import rules: it loads no `src.server`, it calls no global `random`, and `bench.py` imports no game.
- SCP-4 changes SCP's engine and the Foundation's rez this wave, so `test_bench.py`'s SCP numbers may move once it merges. Your proofs must hold on the merged head, and the wave's integration reruns `tests/ai/core`.

## Recordings

This unit changes no game. So `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` must pass unchanged. Never run the recorder with `--write`, and never commit a fixture (PLAN §4.2).

## Rules every wave-3 unit follows

- **Base.** Use the wave-3 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. This unit needs `src`, `tests` and `scripts`, all in that list.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. Where this brief and `docs/draft-door/PLAN.md` or the notes differ, this brief wins.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run or a mutation run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only `tests/ai/core` and the tests you write. Run the full suite once, at the end, for suite_diff.
  - A change under `src/ai/core/` makes `scripts/ci_quick.sh --base <wave base> shared` run everything (`ci_quick.sh:77`), so use pytest on `tests/ai/core` while building.
  - Start no ladder run over 10 CPU-minutes and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs with PLAN §4.2's form: reverse only your source change, run the test, then restore. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff.** The run's prompt gives you the wave base's `base.xml` and `base_direct.txt`.
  1. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, outside the repository.
  2. Run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  3. Rerun each differing id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and run results in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output. Put the base run beside the head run for Proofs 2 and 4n, and for step 0's facts probe.
- The shapes as built:
  - the signature of every public name in `planner.py`, `determinize.py`, `evaluate.py` and `fork.py`;
  - `Plan`'s fields;
  - the new `Action` fields and `GamePort.facts`;
  - how `fork_world` marks a world;
  - how the copies are counted.
- The fixture's rules as built, and every position each planner proof uses, from data.
- Proof 5's table: each mutation and the tests it failed.
- Measured: copies and ms per plan at Regular and at Hard on the fixture (p50 and p95); the 50-pair strength run; the share of replays that ended early; the pile floor before and after.
- Every test id added, with its outcome. Every test id whose outcome changed, with the reason. There should be none.
- Each choice this brief left open, and what you chose.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include `scp_digest`'s own-walk renumbering, for SCP-6.
