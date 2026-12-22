# HS-9: Hearthstone's forward model, its registry, and the planner bot at Regular and Hard

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4, CORE-5 and HS-7b have merged into it, not from `hd-bots`. Its base is that commit; name it in your report. Needs, from earlier waves: HS-7 (wave 5: the legal list with every target, option and place), HS-6 (wave 4: one `play_card`, `use_hero_power` and `attack`), CORE-3 (wave 3: the planner, determinization, the linear evaluation), CORE-2 (wave 2: the ladder), ENG-RNG and HS-3 (the game's RNG on the state), PUZ-hs (wave 2: the puzzle file). From this wave: CORE-4 (the fork's pickler, `tests/time_bounds.py`, the ladder's CPU meter), CORE-5 (the planner's merge and re-plan floor), HS-7b (Swipe and Shield Slam take a target; the port lists them). Runs beside the other late units; no file is shared. Later units that build on it: HS-10 (wave 7: the paced bot turn reads this bot's actions), HS-11 (wave 7: the opponent model, the weight fit and the bar), HS-12 (wave 8: the mulligan keep table from self-play), HS-13 (wave 9: the swap). Plan: `docs/draft-door/PLAN.md` §4.7 row HS-9; §1.2-1.8 and §1.10; §4.14 item 41. Brief written 2026-12-15. Every path and line number below was read at `910384974` (wave 6's base); the files CORE-4, CORE-5 and HS-7b change are read again at your cut.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well (PLAN Goal, §1). Hearthstone's bot today is a rule list (`src/ai/hearthstone_adapter.py`, about 2,000 lines) that plays its cards in one pass and then attacks, so it holds Execute when its own attack would make a target (HS-7's proof 6), reads card text to value cards, and attacks from a list it built before the attack round (HS-7b's step 0: it sent an attack with a minion Sylvanas Windrunner's Deathrattle had just taken). This unit builds the new bot on the shared core: a forward model of the game (the port), a registry for the ladder, an evaluation, the threat term, hints for hard removal, and `Bot` at Regular and Hard. It does not seat the bot in the server (HS-13) and does not run the bar (HS-11); it measures a first reading.

What a caller sees when it is done:

- **`src/ai/hearthstone/port.py`**: Hearthstone's `GamePort`. `apply` plays any listed action synchronously, the end of a turn included, so a fork of a live game plays on, turn after turn, without the async turn manager and without touching the live game. `redeal` deals again everything the seat cannot see: the opponent's hand, library and Secrets in play, and the seat's own library order and the RNG.
- **`src/engine/hearthstone_turn.py`**: the start-of-turn and end-of-turn steps are synchronous functions, which the async turn manager calls, so a game plays the same through the server as through the port.
- **`src/ai/hearthstone/bot.py`: `Bot(seat, difficulty, rng)`**, on CORE-3's `PlannerBot`, at Regular and Hard (the same bot with a smaller budget). It attacks before casting when the attack makes the target, finds lethal, and holds hard removal for a named threat by a hint.
- **`src/ai/hearthstone/registry.py`**: the ladder's Hearthstone entry, with the rungs random-legal, `legacy` (today's hard tier, frozen), `regular` and `hard`, over the served pairings.
- **The numbers the next units plan on**: a fork's and a step's cost, a Hard turn's time, and a first reading against legacy.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN: §1.2 (the package layout); §1.3 (the port, `redeal`, `facts`, the fork, redeal and live-session tests); §1.4 (the search, budgets and time targets); §1.5 (the evaluation); §1.6 ("combat without blocks"); §1.7 row Hearthstone; §1.8 (hints); §1.10 (the ladder and the bar, both readings added on 2026-12-15); §2.1 (the proof rule); §4.2 ("Machine", "Time bounds and slow tests", "Proof words", "Recordings", "Puzzle files move with the change", "New test files", "Late units", "Proof greps"); §4.3 rows `src/ai/core/*`, `tests/time_bounds.py`; §4.5 (the late-unit table); §4.7 rows HS-7 to HS-13; §4.14 item 41; §5 rows "Fork cost and coherence", "What redeal and replays cost per game", "Whether one search world picks lines that hold up in the others"; §6 ask 9.
- `docs/draft-door/games/hearthstone.md`: §2 (how it is played well, lines 20-53), §3 (the bot today), §4 (a bot for this game: the features, the threat, the clone), §7 units 14-18. `docs/draft-door/games/hearthstone.play.md`, "What the bot did that a person would find stupid or unfair".
- `docs/draft-door/wave-2/PUZ-schema.md`: "The normalized action", "How a bot passes a position" (only the first action counts; twins), "How a consuming bot unit uses the file" (a position you add goes in your report).
- Reports, whole where named:
  - `wave-5/reports/HS-7.md`: "As built" (the legal list's payload keys and id form), "For HS-9" (the list's width: median 9, largest 76 at 588 bot turn starts), proof 6 (the fire census).
  - `wave-4/reports/HS-6.md`: "As built", "For HS-7, HS-8, HS-9".
  - The wave-6 reports of CORE-4, CORE-5 and HS-7b (on `hd-w6-all`): the fork's new shape and `tests/time_bounds.py`'s names; the planner's merge rule and re-plan floor; Swipe's and Shield Slam's targets.
  - Ports to copy: `wave-5/MTG-10.md` and `wave-5/reports/MTG-10.md` (a port on the shared `Game` engine, its redeal with pinned cards, its fork and redeal tests, its `_Legacy` rung); `wave-4/reports/SCP-6.md` and `wave-5/reports/SCP-7.md` (the bot on `PlannerBot`, the budget set from measured costs, `test_bot_puzzles.py`, sharded bar runs); `wave-5/reports/CATS-7.md` (the Hard bot's bar report).
  - `wave-3/reports/CORE-3.md` ("The shapes as built"; replays match by `Action.id`), `wave-2/reports/CORE-2.md` ("The registry contract as built").
- The code (line numbers at `910384974`; re-read the core at your cut):
  - `src/ai/core/port.py` (140 lines): `Decision` `:25`, `Action` `:37-65` (`chance` marks a draw, search, reveal or random pick), `Result` `:68`, `View` `:80`, `Outcome` `:96`, `GamePort` `:104-140`.
  - `src/ai/core/planner.py` (389 lines at the base; CORE-5 changes it): `plan_turn` `:249`, `choose` `:294`, `PlannerBot` `:324-389`. `src/ai/core/budget.py` (the presets `:22-23`). `src/ai/core/evaluate.py` (`LinearEval`). `src/ai/core/fork.py`: `fork_for_seat` `:95-100`, `fork_world` `:103-111`, `redeal_pools` `:114-143` (pools of zone keys, pinned ids), `state_digest` `:242`, `closure_census` `:301`. `src/ai/core/bench.py` and `scripts/ladder.py`.
  - `src/ai/mtg/port.py` (its `redeal` `:1120-1133`: the opponent's face-down exiled cards pooled with the rest of exile pinned) and `src/ai/mtg/registry.py` (`CAPS` `:59`, `deal` `:78`, `_Legacy` `:95-140`, `BOTS` `:142`): the model to copy.
  - `src/engine/hearthstone_legal_actions.py`: `legal_hearthstone_actions` `:27-50`, `apply_hearthstone_action` `:127-149` (async only for `HS_ATTUNE_CARD` and `HS_END_TURN`), `_play_variants` `:172-185`.
  - `src/engine/hearthstone_play.py`: `play_card` `:138`, `use_hero_power` `:205`, `attack` `:239-252` (each synchronous, `(ok, reason, events)`).
  - `src/engine/hearthstone_turn.py` (589 lines): `run_turn` `:67-125`, `end_turn` `:127-145`, `_run_draw_phase` `:147-252`, `_run_main_phase_start` `:254-272`, `_run_human_turn` `:274-309`, `_run_end_phase` `:311-410`, `_emit_turn_start` `:412-425`, `_emit_turn_end` `:427-440`, `_check_state_based_actions` `:451-453`, `check_state_based_actions` `:455-516`, `_run_ai_turn` `:535-562`. Only `run_turn`, `end_turn`, `_run_draw_phase` (`:250`), `_run_human_turn` and `_run_ai_turn` await anything; the step bodies emit through the pipeline synchronously.
  - `src/engine/game.py:1111-1176` (`Game.attune_card`, Frierenrift: a coroutine that awaits nothing). Read only.
  - `src/ai/hearthstone_adapter.py`: `take_turn` (`:218` calls `_execute_attacks`), `_execute_attacks` `:1521-1566`, `_execute_attack` `:1962-1967`. Read only: it is the `legacy` rung, frozen.
  - `src/cards/hearthstone/decks.py`, `riftclash.py`, `stormrift.py`, `frierenrift.py` (the served decks and each variant's `install_<variant>_modifiers`); `tests/test_hearthstone_rng.py:92-137` (`_play_case`: how a seeded game is built and played by the legacy bot); `tests/test_hearthstone_human_path.py` (a server session waiting on a person: the live-session fork).
  - `tests/ai/hearthstone/puzzles.yaml` (15 positions, 3 of them blunders), `puzzle_setup.py`, `test_puzzles.py`; `tests/ai/scp/test_bot_puzzles.py` (how a bot unit runs the positions).
  - `tests/time_bounds.py` as CORE-4 left it (`fork_cost`, `assert_fork_is_cheap`, `Meter`, `FORK_LIMIT_MS`, at the base `:1-` with `REFERENCE_CALIBRATION_MS = 1.71`).

## Files you own

- New `src/ai/hearthstone/`: `__init__.py`, `port.py`, `features.py`, `weights.json`, `bot.py`, `registry.py`, `hints.json`, and `plans.py` only for a line the search provably misses (named with its position).
- `src/engine/hearthstone_turn.py`: the start-of-turn and end-of-turn steps (step 1), and the async callers that now call them. Nothing else in it.
- `tests/ai/hearthstone/`: new test files (`test_port.py`, `test_fork.py`, `test_redeal.py`, `test_replay.py`, `test_registry.py`, `test_hints.py`, `test_bot.py`, `test_bot_puzzles.py`, `test_chance.py`); `puzzles.yaml` only for a new position (step 8); `puzzle_setup.py` only if the loader must build state the engine now builds differently (PLAN §4.2, "Puzzle files move with the change"). Not the existing positions' `expect`s or `avoid`s.
- Your report: `docs/draft-door/wave-6/reports/HS-9.md`.

## Scope against the plan's row

- **The rows' file list holds; three things are spelled out.** The chance rule (step 3) and the place children (step 4) are the port's and the bot's; Frierenrift's attune is played through the port without editing `game.py` (step 2); a puzzle position is added only if the existing one does not hold §4.14 item 41's finding (step 8).
- **The bar is HS-11's (W7).** This unit reads a first measurement (step 9), on tuning seeds, and gates nothing on it. It never plays the bar's run seed 1.
- **Weights are set by hand here**, each with its reason; the fit from positions (§1.5) is HS-11's.
- **Not yours:** the server (HS-13 seats the bot), the legacy adapter (frozen as the `legacy` rung), the engine beyond the turn steps, the core (a core change you need goes in your report; the coordinator assigns it, §4.3), the mulligan (HS-12; until then the registry keeps every opening hand, as `tests/test_hearthstone_rng.py:126` does).

## Do not touch

- `src/ai/core/**` (CORE-4, CORE-5), `scripts/ladder.py`, `tests/ai/core/**`, `tests/time_bounds.py` (CORE-4).
- `src/engine/` beyond `hearthstone_turn.py`'s steps: `hearthstone_legal_actions.py`, `hearthstone_play.py`, `hearthstone_targets.py` (HS-7b), `hearthstone_combat.py`, `game.py`, `mode_adapter.py` (PKM-7), `pipeline/**`.
- `src/ai/hearthstone_adapter.py`, `src/server/**`, `frontend/**`, `src/cards/**`.
- `tests/ai/hearthstone/puzzles.yaml`'s existing positions, `expect`s and `avoid`s; `test_puzzles.py`. Your bot may not pass by changing what a position expects.
- `tests/fixtures/**`, `tests/conftest.py`, `pytest.ini`. Never commit a recording.

## What is true now

Read at `910384974`; re-read at your cut.

- There is no `src/ai/hearthstone/` package; the ladder has no Hearthstone entry.
- `apply_hearthstone_action` is async; its end of turn awaits `turn_manager.end_turn()`, whose steps await nothing but the state-based check's async wrapper. The next turn's start (turn number, mana, draw, fatigue, the main phase's start) is reached only through `run_turn`, which then hands the main phase to the AI handler or the person (`hearthstone_turn.py:67-125`).
- The architect's probe (PLAN, "What this plan rests on"): a whole-`Game` cloudpickle round trip of a 10-turn Mage against Warrior game took 5.1-12.4 ms at load 69, 141 KB, 67 objects and 68 interceptors; the copy stepped 2 turns left the original's digest unchanged. The bot critic's beam: 96 to 217 nodes per Hearthstone turn at beam 8 to 16, 6.3-6.7 ms per node, 0.6-1.4 s per turn. None of this is on the reference machine; CORE-4 changes the fork.
- The legal list's width at a bot's turn start: median 9, largest 76 (HS-7's report): a minion is listed once per place (up to 7) and per legal target.
- The 15 served decks: the 9 Vanilla class decks, Riftclash and Stormrift Pyromancer and Cryomancer, Frierenrift Frieren and Macht. Each served deck is the only one of its hero in its variant, so the hero the seat sees names the opponent's list (check it; if two served decks share a hero, the redeal deals from a belief over them, as SCP-7's does).
- The puzzle file: 15 positions, 3 blunders; `hearthstone-attack-before-execute` (`puzzles.yaml:340-377`) expects Kor'kron Elite to attack the Ironbark Protector, and its `avoid` (Execute first) carries `guarded:` since HS-7, because Execute is not offered while no enemy minion is damaged.

## Change

Do the steps in this order and commit each green step on its own. Measure before you tune.

### Step 0. Reproduce at your cut

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/hearthstone tests/test_hearthstone_rng.py tests/test_hearthstone_play.py tests/test_hearthstone_human_path.py tests/hearthstone/test_hs7_legal.py tests/server/test_client_state_snapshots.py` and keep the output.
2. Record Hearthstone to scratch: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.base.json`.
3. With `tests/time_bounds.py`'s `fork_cost` (as CORE-4 left it), read a fork of a seeded Vanilla game (Mage against Warrior, legacy hard on both seats, as `_play_case` plays it) at turns 4, 8 and 12, beside a deep copy of the same game. This is the cost step 6's budget starts from.
4. Run the legacy bot over the 15 puzzle positions (its first action, normalized as PUZ-schema says) and keep which pass: the new bot is compared with it.
5. Count `ruff check --select F --output-format concise` on `src/engine/hearthstone_turn.py`.

### Step 1. The turn's steps, synchronous (`src/engine/hearthstone_turn.py`), one commit

- A synchronous `begin_turn(player_id=None)` that does what `run_turn` does before the main phase hands off: sets the active player, raises the turn number, emits the turn start, runs the draw phase (mana, the draw, fatigue) and the main phase's start, and returns the events. A synchronous `finish_turn()` that does what `end_turn` does: the end phase, the state-based check (the synchronous `check_state_based_actions`), the turn end, and the next player's index.
- `run_turn` calls `begin_turn` and keeps its async hand-off of the main phase; `end_turn` calls `finish_turn`. Nothing else changes: the same events in the same order.
- **Proof that nothing moved:** the Hearthstone recording at your head equals step 0.2's (the server plays through these functions); `tests/test_hearthstone_rng.py` passes with the same digests; a seeded legacy-against-legacy game's per-half-turn `state_digest` list is identical before and after (write it to scratch at the cut, compare at your head).

### Step 2. The port (`src/ai/hearthstone/port.py`), one commit

`HearthstonePort` implements `GamePort` (`src/ai/core/port.py:104-140`):

- **`decision(game)`**: `Decision(active, "main")` while the game is not over; `None` once it is. If a served card opens a pending choice (`game.get_pending_choice()`; HS-7 removed every target dialog, so none should), the decision is that choice's seat and kind `choice`; check and report.
- **`legal(game, d)`**: one `Action` per entry of `legal_hearthstone_actions(game, d.seat)`, with `id` the list's id, `label` its label, `kind` the type lowercased without `HS_` (`play_card`, `hero_power`, `attack`, `attune_card`, `end_turn`), `source` the card or attacker, `targets`, `modes` (`(choice,)`), `placement` (`str(slot)`), and `chance` by step 3's rule. Disabled actions: one per hand card, attacker and Hero Power that has no listed action, with the rule's reason (`play_refusal`, `attack_refusal`, `hero_power_refusal`), as HS-8's `client_fields` computes them; the planner ignores them.
- **`apply(game, a)`**: synchronous, through the same functions `apply_hearthstone_action` calls (`play_card`, `use_hero_power`, `attack`) with the action's fields; `end_turn` runs `finish_turn()` and, unless the game is over, `begin_turn()` for the next seat, so the next decision is the next seat's main. `attune_card` runs `Game.attune_card`'s coroutine to its end without an event loop: it awaits nothing (`game.py:1111-1176`), so one `send(None)` finishes it; a helper does that and raises if the coroutine ever suspends, and a test holds it. (A synchronous attune in `game.py` would be cleaner; `game.py` is not yours: report it.) `Result(ok, reason, events)` with the event type names. A refused action changes nothing.
- **`view(game, seat)`**: what the seat sees: both heroes' life, armor, weapon and Hero Power state, mana, both boards with current stats and keywords, the opponent's hand size, Secret count and class, both graveyards, the seat's own hand, the turn. Never the opponent's hand, library or Secret names, or either library's order.
- **`outcome(game)`**: winner, cause (a hero at 0, fatigue, a concession) and turns.
- **`known_lists(game)`**: each seat's served list by card name.
- **`redeal(fork, seat, rng)`**: in place, from `rng` alone:
  1. The opponent's Secrets in play: each Secret slot gets a Secret card from the opponent's unseen pool (their hand, library and in-play Secrets, sorted by name and id, shuffled with `rng`), so a slot always holds a Secret. Move objects between zones, as `redeal_pools` does, so every object keeps its interceptors; zone gating (ENG-ZONE) makes a Secret's trigger live only on the battlefield. Check it: a Secret dealt into play fires on its trigger in that world.
  2. The rest: `redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{opp}", f"library_{opp}"]], pinned)` with the Secrets in play pinned, which also reseeds `state._rng`.
  3. Pinned: a card the seat saw go into the opponent's hand from a public zone (a minion Sap or Freezing Trap returned) stays in that hand. If the state cannot tell which card that is, pin nothing and say so: a weaker world, never a leak.
  4. Canonical: the result depends only on the seat's view and `rng` (pools sorted by name and id before the shuffle).
- **`facts(game)`**: what `state_digest` cannot read from objects and zones: each player's life, armor, mana crystals and available mana, overload, fatigue counter, weapon attack and durability, Hero Power used, cards played this turn, Frierenrift's `variant_resources`, and anything else the evaluation reads from the player. JSON values only; a player id counts as its seat (§1.3).

Tests in `tests/ai/hearthstone/test_port.py`: every listed action applied on a fresh fork answers ok (HS-7's G2 does the same through the engine functions; here through `apply`); a refused action changes nothing; `end_turn` gives the next seat's main decision with its mana and draw done; Frierenrift's attune through `apply`; `view` holds no opponent card name from the hand, library or a Secret (a test that changes each and compares the views); `outcome` on a hero at 0 and on fatigue.

### Step 3. Chance actions (`port.py`, `tests/ai/hearthstone/test_chance.py`)

PLAN §1.4 step 5: the bot plays a line up to and including its first chance action, then re-plans. An action is chance when what follows depends on something the seat cannot see: a draw, a random pick, a Discover, a random amount, a Secret that may fire. The rule, set once in the port: an action is chance when its card's or Hero Power's resolution draws or reads the state's RNG, or when it is an attack, a play or a Hero Power while the opponent has a Secret in play. Derive the card part without a hand list: for each served card and Hero Power, play it on two forks of one position whose RNG is reseeded differently (and whose libraries are redealt) and compare the digests; a card whose results differ, or that emitted a `DRAW`, is chance. Store the result as data the port reads (a frozenset of names written by a script you keep in `tests/ai/hearthstone/`, with a test that fails when a served card's measured chance differs from the set).

The test: over 4 seeded legacy games, every action that drew from the RNG or emitted `DRAW` (a spy on `state._rng` and the events) was marked chance by `legal`; and no action marked chance was deterministic in every one of 8 reseeded forks (or the report names it and why it stays).

### Step 4. The fork, redeal and replay tests (`test_fork.py`, `test_redeal.py`, `test_replay.py`), one commit

PLAN §1.3, read through CORE-4's fork and `tests/time_bounds.py`, with no waiver of this unit's own:

- `test_fork.py`: after 8 seeded turns, `closure_census` finds no closure cell of the fork pointing into the original; stepping the fork two turns through `apply` leaves the original's `state_digest` (with `facts`) unchanged; **a fork of a game held by a live server session with a person's action pending** (`tests/test_hearthstone_human_path.py`'s session at the person's turn) succeeds, holds no reference to the session, and plays on through `apply` to the next turn while the live game waits unchanged; the round trip is recorded at turns 4, 8 and 12 through `fork_cost`; at turn 8 `assert_fork_is_cheap` (no slower than a deep copy of the same game, and at most 15 ms of CPU on the reference machine, §4.2). A fork that fails either clause is a finding: report it with the numbers (PLAN §1.3: a game over 15 ms at turn 8 gets a game-specific fork before its bot); do not mark the test expected to fail.
- `test_redeal.py`: over 50 redeals of a mid-game position, the fork's top 5 cards of each library and its next 3 RNG draws match the true game's no more often than chance; each Secret slot's dealt name matches the true one no more often than chance for the opponent's Secrets; two true states with the same view and one `rng` give the same redealt digest (one where the opponent holds Fireball and one where it holds Frostbolt, the rest the same); a Secret dealt into play springs on its trigger; the redeal's cost is recorded.
- `test_replay.py`: one seeded game, bots on both seats, played in two processes under `PYTHONHASHSEED` 1 and 2, gives the same per-half-turn id-free digest list (PLAN §2.1); the same seed and the same bot seed give the same choices.
- Record in your report: a fork's and a step's (one `apply` plus `legal`) cost at turns 4, 8 and 12 on three pairings (a Vanilla, a Riftclash and a Frierenrift one), in CPU time on the reference machine through `tests/time_bounds.py`, p50 and p95. The next wave budgets on them.

### Step 5. The evaluation and the threat (`features.py`, `weights.json`)

From `hearthstone.md` §4 and PLAN §1.5, §1.7 row Hearthstone: each side's race clock (turns to kill from its board and burn reach), life and armor with a steeper weight near zero, the board's value from current stats and keywords (Taunt, Divine Shield, Windfury, Stealth, a Deathrattle while not silenced), cards in hand, mana efficiency, the weapon, the opponent's Secret count, fatigue risk. The threat: the opponent's best next turn from its visible board's attack plus the burn reach of its remaining list (`known_lists` minus seen cards; the world's hand in each dealt world). Write each weight's reason in `weights.json` (as SCP-6 did); one weight set to start, a plan per deck only if a position needs it.

Tests: the evaluation prefers a board that kills before the opponent's (a race fixture); the threat counts a Fireball in the world's hand against a hero at 6.

### Step 6. The bot, its budget and its hints (`bot.py`, `hints.json`)

- `Bot(seat, difficulty, rng)` with `decide(game, decision, port) -> Action`: CORE-3's `PlannerBot` with this game's evaluation, threat and prior (as CORE-5 left the planner). The prior (child order): a lethal-looking attack, then plays and attacks by the evaluation after one apply, End turn last.
- **Places.** A minion is listed once per place. The place matters only where an adjacency effect reads it (the played card or an own minion whose text says "adjacent": Defender of Argus, Flametongue Totem, Dire Wolf Alpha, Sunfury Protector and the rest the text rule finds). Elsewhere the bot keeps one place (the right end) as the child, so the beam spends no node on equal boards; say how many nodes this saves on step 9's games.
- **Budgets.** `BUDGETS` per tier in `bot.py`, set from step 4's measured costs so that a Hard turn, re-plans included, fits 3 s at p95 on the reference machine and any other Hard decision 1 s (PLAN §1.4); Regular the same bot with a smaller budget. Write in the docstring how each number was set (per-call costs, copies per plan, the estimate, the measured p50 and p95).
- **Hints** (PLAN §1.8, `hints.json`): `{"timing": "hold", "role": "hard removal"}` for served hard removal (a single-target destroy, transform or take control: Assassinate, Execute, Polymorph, Hex, Shadow Word: Death, Mind Control, Siphon Soul and the rest the rule finds), keyed by card name and the sha256 of its rules text and stats. The bot reads a hold as a cost on using the card on a target below a threat line (its evaluation's value of the target), so it keeps it for a named threat. `test_hints.py`: every served card the rule finds has an entry, no entry is stale (a changed text or stat fails it), and each `role` is checked against the events the card emits on a fork (a "hard removal" card destroys, transforms or takes control).
- **The legacy bot's faults the new one must not have** (§4.14 item 41; HS-7b step 0): it plays every card before it attacks, and attacks from a list built before the round. The new bot decides each action from the legal list of the current position, so neither can happen; `test_bot.py` holds both: from `hearthstone-attack-before-execute`'s position the Hard bot's turn (all its actions, through `apply`) attacks the Ironbark Protector with Kor'kron Elite and then plays Execute on it; and in a position where an attack kills a Sylvanas Windrunner whose Deathrattle takes one of the bot's minions, no action the bot sends afterwards is refused.

Tests in `tests/ai/hearthstone/test_bot.py`: lethal found when on board (a two-minion and Fireball lethal) and a "lethal" that needs one world's draw refused; the same view, the same choice (two true states that differ only in the opponent's hand give the same action from one bot seed: the bot reads no hidden card through its worlds); a seeded Hard game against legacy through `bench.play_port` finishes with no error and no `PortError` (cut at about 30 s); no refused action in 4 seeded bot-against-bot games.

### Step 7. The registry (`registry.py`), one commit

The ladder's contract (CORE-2's report, "The registry contract as built"; copy `src/ai/mtg/registry.py`):

- `GAME = "hearthstone"`, `CAPS` (turns: 1.5 times the longest game the legacy games of step 9 reach, at least 1.5 times HS-7's longest proof-6 game of 28 half-turns; decisions: measured, then 1.5 times), `pairings()` (the 9 Vanilla class decks paired as served, and each variant's two decks against each other with the variant's modifiers installed), `deck_list(deck)`, `deal(seed, deck_a, deck_b)` / `build_match(seed, deck_a, deck_b, bot_a, bot_b)` (as `tests/test_hearthstone_rng.py:92-137` builds a game, with `state.rng_seed` from the seed, every opening hand kept until HS-12), and `BOTS`: `random` (random-legal), `legacy` (today's hard tier: at its seat's main decision it plays its whole turn with `HearthstoneAIAdapter(difficulty="hard").take_turn` on the true game, then answers End turn; as MTG's `_Legacy` does, the rung reads the true game, which is what the legacy bot does in the server), `legacy-medium`, `regular`, `hard`.
- Tests (`test_registry.py`): one pair of each rung against `legacy` finishes with no error; the deals of one seed are equal under two `PYTHONHASHSEED`s, ids renumbered; `bench.load("hearthstone")` finds the registry.

### Step 8. The positions (`test_bot_puzzles.py`; `puzzles.yaml` only as below)

- Run every position at Hard (bot seed `seed_for(1, <position id>, 0)`) and at Regular, and over bot seeds 0 to 4 at Hard, normalized and checked by PUZ-schema's rule (the first action; twins). PLAN §1.10 criterion 4: every blunder position (3) and at least 90% of the play-well positions (12: at most one miss) at Hard. A position the bot fails is reported with its choice, its best line and that line's score beside the expected line's; then the bot is fixed, not the position.
- `hearthstone-attack-before-execute` holds §4.14 item 41's finding if the legacy bot fails it (step 0.4) and the new bot passes it. If the legacy bot passes it (its first action could be the expected attack), add one position that only an attack-first line passes, with its note line, and name it in your report for the coordinator (PUZ-schema: a position the bot unit adds goes to the report); do not change the existing one.

### Step 9. A first reading, and the time (reported, not gated)

On the suite box (§6 ask 9; one run at a time, at its low priority), never on this Mac, which has frozen under load. Tuning seeds only (`--run-seed 101` to `110`); the bar's run seed 1 is HS-11's.

| Run | Command (`scripts/ladder.py run --game hearthstone ...`) | Report |
|---|---|---|
| Hard against legacy | `--a hard --b legacy --pairs 48 --run-seed 101` | paired share and interval, per-deck table, causes, caps, errors |
| Hard against random-legal | `--a hard --b random --pairs 20 --run-seed 102` | share |
| Hard against Regular | `--a hard --b regular --pairs 48 --run-seed 103` | share and interval |
| Time | the runs above, through `bench`'s meter as CORE-4 left it (CPU time converted to the reference machine) | a Hard turn's p50 and p95 (re-plans included) and any other Hard decision's, per variant |

Time the first 4 pairs of the first run before you plan the rest. If a Hard turn's p95 is within a third of 3 s, say so: a bound a game comes near is read on the reference machine (§4.2), which the coordinator schedules. **When a number is short of what the bar will ask** (§1.10: 0.60 against legacy with the lower bound at 0.55; 0.95 against random-legal; 0.55 against Regular), report the measurement and its causes; never a lowered number, a cut run or a changed position. HS-11 tunes and reads the bar.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Source | Step; test |
|---|---|---|
| Port, registry, the planner bot at Regular and Hard, features, hints for hard removal | §4.7 row HS-9 | 2, 5-7 |
| The end-of-turn and start-of-turn steps become synchronous functions a fork can call, which the async turn manager calls | §4.7 row (HS-6's brief writer, the wave-4 checker) | 1 |
| The legacy bot plays its cards before it attacks, so it holds Execute when its own attacks would make a target: a puzzle holds the position, and the new bot attacks first | §4.14 item 41 (HS-7) | 6, 8 |
| Found by HS-7b's brief writer: the legacy bot attacks from a stale list after a Deathrattle takes its minion ("Not your turn", HS-7's seed 109) | HS-7b step 0 | 6 (the new bot's test) |
| Swipe, Shield Slam (HS-7b) take a target the port lists | §4.5 late-unit table | 2 (`test_port.py` lists Swipe at every enemy character) |

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **The turn steps changed nothing** (step 1): the per-half-turn digest list of the seeded legacy game, before and after, identical; `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_rng.py tests/test_hearthstone_human_path.py tests/test_hearthstone_bot_vs_bot.py tests/server/test_client_state_snapshots.py` passes; the Hearthstone recording at your head equals step 0.2's (`cmp`).
2. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone tests/ai/core` passes; give the new ids.
3. **Fork, redeal and replay** (step 4): the tests pass; the cost table, at turns 4, 8 and 12, per pairing, with the deep copy's beside the fork's, read through `tests/time_bounds.py`.
4. **Chance** (step 3): the test passes; the set's size and the cards in it.
5. **The positions** (step 8): `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_bot_puzzles.py -rA`, each position's action and time; the table of Hard, Hard over seeds 0-4, Regular, and the legacy bot.
6. **The first reading and the time** (step 9): the table filled in, with each run's command, share, interval, per-deck table, causes, caps, errors and timings, and the box's load during each.
7. **No legacy game moved.** A legacy-against-legacy ladder run of 10 pairs (`--a legacy --b legacy-medium --pairs 10 --run-seed 101`) at your head gives the same JSON, `timing` aside, as the same run with `hearthstone_turn.py` reversed to your cut (step 1 changed no play).
8. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.ai.hearthstone.bot, src.ai.hearthstone.registry"` exit 0.
9. **No new lint.** `ruff check --select F --output-format concise` on `src/engine/hearthstone_turn.py` and every new file shows no finding step 0.5 did not.
10. **suite_diff** (PLAN §2.1), against the wave's base files (`hd/base6/base.xml`, `hd/base6/base_direct.txt` in the run's scratch folder, made at `910384974`), with the differences the units merged before your cut named from their reports: run your head's suite on the suite box after your last commit (`SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`), then `python3 scripts/safety/suite_diff.py`. If the coordinator hands you a suite run of your cut, compare against that instead and say which. The only differences of your own: your new ids, all passed. A differing id that changes between runs of one commit is flaky: rerun it twice at the cut and twice at your head.

## What must not change

- How the game plays through the server: the Hearthstone recording, the legacy games, every Hearthstone test (proofs 1 and 7).
- The legacy adapter and its choices.
- The core, the legal list, the play rule.
- The puzzle file's existing positions, `expect`s and `avoid`s.

## Recordings

This unit changes no recording and no corpus: the server keeps the legacy bot until HS-13, and step 1 moves no event. Record Hearthstone to scratch at your cut and at your head; if they differ, find the cause before you go on: it is a defect. Never run `--write`; never commit a fixture.

## Rules every wave-6 unit follows

- **Base.** A late unit: the wave's branch `hd-w6-all` once CORE-4, CORE-5 and HS-7b have merged there, as the run's prompt names it. Work in your own git worktree; in a sparse checkout include `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and has frozen under load. While building, run only the tests this brief names and the ones you write, one run at a time, at `nice -n 19`. Ladder runs, profiles over a minute and the full suite go to the suite box (§6 ask 9), one at a time, at its low priority, through a copy of `hd/remote_suite.sh` with its run line changed; leave everything else on the box alone. Start no long-lived process; never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the cut and passes at your head (`CLAUDE.md`). Show both runs.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch files, JSON runs, profiles and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- Your cut's commit on `hd-w6-all`, and the commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- As built: the turn steps' signatures; the port's `Action` mapping, its disabled actions, `apply`'s end of turn and attune, `view`'s fields, `facts`' keys; the chance rule and its set; the redeal (pools, Secret slots, pinned cards, its cost); the features with their weights and reasons; the threat; the prior and the place rule with the nodes it saves; `BUDGETS` per tier and how each number was set; the hints and their rule; the registry's rungs, pairings and `CAPS` with how each was set.
- The cost table (fork, step, redeal; turns 4, 8, 12; three pairings; on the reference machine through `tests/time_bounds.py`) for the next wave's budget.
- The positions: Hard, Hard over seeds 0-4, Regular and the legacy bot, per position; any position added, with its note line.
- The first reading: step 9's table filled in, with the time, and what HS-11 should look at first.
- Every test id added, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each; any core change the bot needed (PLAN §4.3); a synchronous attune in `game.py`, if you would have used one.
