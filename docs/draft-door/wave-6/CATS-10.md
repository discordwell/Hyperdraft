# CATS-10: The Cats swap: the new bots on the server's seats, the decks retuned with Hard on both seats, the legacy bot deleted

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4 has merged there, not from `hd-bots`. It reads CORE-4's fork (`src/ai/core/fork.py`, whose pickler CORE-4 changes) and its time bounds (`tests/time_bounds.py`: `Meter`, `fork_cost`, `assert_fork_is_cheap`, and the calibration CORE-4 moves under `src/ai/core/`), as they are at the cut, with no waiver of its own; your report names the cut's commit. Needs CATS-7 (wave 5: the Hard bot, the legacy rungs, the refill) and CATS-8 (wave 5: the board and the server's `mode_state` fields), both merged at `910384974`. Every early unit of the wave, CATS-9 (the wiki and the introduction) among them, has merged at your cut (the checker, 2026-12-15): CATS-9's files are disjoint from yours, and its wiki reads the decks, Moods and card texts you retune, so its test must keep passing at your head. Later units that build on it: BROWSER-cats (wave 7), and every game's swap unit, which copies the rewritten commands. Plan: `docs/draft-door/PLAN.md` §4.7 row CATS-10, §1.3 (the live-session fork test), §1.4 (the wall ceiling), §1.10 (the bar, its two readings of 2026-12-15), §2.6 (the commands' discovery step, `/new-game`), §4.3 (`src/engine/__init__.py`), §4.10 items 7 and 11, §4.12 items 5, 12 and 13, §4.13's CATS-7 rows, §4.14 items 9, 24 and 42, §5 (the Cats ceiling row), §6 ask 10. Brief written 2026-12-15. Every line number below was read at `910384974`; CORE-4 changes no Cats file, so they hold at your cut unless its report says otherwise.

## Goal

The owner asked for a good non-LLM bot per game, the old code torn out, and decks that are each a pinnacle of their archetype, balanced against the strongest player. Cats has the bots: CATS-6's Regular and CATS-7's Hard met the bar (criteria 1, 2, 3a on the pooled reading, 4 and 5; 3b stays open, §4.13). But no player meets them. Today:

- **The served "Hard" is the legacy tier, which reads the person's hidden hand.** `src/server/modes/cats.py:402-426` seats `CatsAIAdapter(_bot_logic(level), seat)` on every bot seat (`:403`, `:425`); legacy Hard estimates the person's plays from their real hand (`tests/test_cats_legacy_bot.py::test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces` passes at the base).
- **Three Moods are dead as Counters.** The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare print "As Counter: highest Value wins." (`moods.py:46`, `:58`, `:64`, `CounterRule(HIGHEST)`), and a Mood's own Value is 0, so as Counter each wins only against a Pounce worth 0. Five of the six decks hold one (CATS-4).
- **Gary the One-Eyed Tabby works against his own decks** (`commanders.py:40`, `SneakyPrinted`): under Sneaky his seat's cards play their printed Value, so Shadow Cats' and Naptime Denial's Sneaky bluffs lose their point (Whispertoes plays as 2, The Shadow Loaf as 1; CATS-6).
- **The decks were never measured with an honest strong bot on both seats.** `decks.py:1-6` still says "4 decks" and names `scripts/play/cats_tournament.py`, which CATS-5 deleted (`63564cf7c`).
- **The owner's skills find a game through its legacy adapter.** `/build-decks`, `/ng-plus`, `/ultra-loop` and `/brainstorm-variants` look for `src/ai/<game>_adapter.py`, bias presets and per-game tournaments; `/new-game` builds a new game's bot from `hearthstone_adapter.py` and `minecraft_adapter.py`, and its Stage 10b asks for fields that now live in `frontend/src/draft/<game>.ts`.

What a player or a caller sees when it is done:

- **A Cats match at Regular plays CATS-6's Regular; at Hard, CATS-7's Hard**, one bot per session and seat for the whole game, drawing from the session's seed, so a seeded match replays. No served bot reads a hidden card. A Hard decision is bounded by a wall ceiling in the server only.
- **Each of the six decks wins 40% to 60% of its games with Hard on both seats**, and no served card goes unplayed by Hard. The three Moods do something as Counters, or leave the decks.
- **`src/ai/cats_adapter.py` is gone**, with its tests and the legacy rungs.
- **`import src.engine.cats_core` loads nothing else from `src`.**
- **The core says where a forced claim goes** (`cats_core.forced_claim`), and the server reads it instead of building its own claim state.
- **The skills** find a game through `src/ai/<game>/registry.py` and `scripts/ladder.py` first, and the legacy layout only for a game that has no registry; `/new-game`'s bot template is `src/ai/cats/`.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.3 (the fork and its tests: "a fork of a game held by a live server session with a pending human action succeeds and holds no reference to the session"), §1.4 (the budgets and the wall ceiling: "The wall ceiling applies only in the server, where it returns the best line found so far"), §1.7 (the Cats row), §1.10 (the ladder, the bar's five criteria, "A margin under 0.05 is read on a pooled run", "Balance comes after").
  - §2.1 (the proof rule), §2.2 order 9 (a swap migrates callers, then deletes, in one unit), §2.6 (the rows `/build-decks …`, `/new-game`).
  - §4.2: "Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "Late units", "Proof greps".
  - §4.3 rows `src/ai/core/*` (CORE-4 and CORE-5's; you read them), `tests/time_bounds.py` (CORE-4's), `.claude/commands/*.md` (yours: five commands; SCP-8 holds `new-set.md`), `src/ai/__init__.py, src/engine/__init__.py` (yours), `tests/server/snapshot_recorder.py` (HS-8's this wave), `tests/fixtures/corpus/<game>/` (the integration's).
  - §4.7 rows CATS-6 to CATS-10; §4.13's CATS-7 rows; §4.14 items 9, 24, 42; §5, the row "What share against random-legal perfect information reaches in Cats", whole; §6 ask 10.
- `docs/draft-door/games/cats.md` §2 (lines 21-73), §7 unit 14 (the retune). `docs/draft-door/games/cats.play.md` lines 151-161 (the bot's blunders).
- Reports:
  - `wave-5/reports/CATS-7.md`, whole: "Hard as built", "The bar", "Time", Round 2's design table and its description of the hidden-card search, Round 3's held-out table, "Breaks for others" (what this unit needs to seat Hard).
  - `wave-5/LANDING.md`, sections "Time bounds" (the calibration and `Meter`) and "CATS-7" (3a's pooled reading; the corpus seeds now (0, 3)).
  - `wave-5/reports/CATS-8.md`: "The payload as built" (how `claim.forced` is computed) and "Breaks for others" (the public `forced_claim`).
  - `wave-4/reports/CATS-6.md`: "The port as built", "Breaks for others" (the live-session fork test; Gary).
  - CORE-4's report (`docs/draft-door/wave-6/reports/CORE-4.md` on `hd-w6-all`): the pickler, where the calibration now lives, and `bench`'s meter.
  - CATS-9's brief (`docs/draft-door/wave-6/CATS-9.md`): the wiki's manual and glossary name test ids in `tests/test_cats_core.py` and `tests/cards/cats/` as proofs, and its census reads `served_payload`.
- The code at your cut:
  - `src/server/modes/cats.py` (the docstring `:1-23`, `_cats_ai_adapters` `:12`; `_BOT_LOGIC_FOR_LEVEL` `:45`, `_bot_logic` `:48-52`; `_take` `:69-86`; `_bot_move` `:89-98`; `_drive_bots` `:112-115`; `_what_if` `:319`; `_laid` `:329`; `_forced_claim` `:339-369`; `_claim_preview` `:371`; `setup_game` `:402-430`; `run_game_loop`; `handle_action`).
  - `src/ai/cats/bot.py` (42 lines), `hard.py` (`Budget` `:58`, `HARD` `:76`, `Hard` `:200-269`: `choose`, `_choose`, `worlds`, `search`), `port.py` (`CatsGame` `:64-69`, `PORT`), `plans.py` (`_forced_gain` `:221-232`), `registry.py` (the docstring `:1-20`, `Legacy` `:37-46`, `BOTS` `:53-60`).
  - `src/ai/cats_adapter.py` (the legacy bot).
  - `src/engine/cats_core.py`: the rules (`:14-74`), `_claim_piles` and `claim_piles` (`:615-634`), `_active` (`:548-564`), `CatsState.spec` (`:404`), `score` (`:714`).
  - `src/engine/__init__.py` (258 lines of re-exports; 677 `from src.engine import …` lines in `src`, `tests` and `scripts` read them).
  - `src/cards/cats/CATS/decks.py` (`:1-6`; Gary's decks' comment `:435`), `moods.py`, `commanders.py`.
  - Tests: `tests/ai/cats/` whole (`test_fork.py`'s docstring `:1-7` says the live-session test waits for this unit; `test_registry.py:14`, `:39-53`; `test_legacy.py`), `tests/test_cats_core.py` (the purity test, `_ALONE` `:829-842` and `:845-849`, whose comment says the package loads the engine), `tests/test_cats_legacy_bot.py`, `tests/test_cats_smoke.py`, `tests/test_cats_decks.py`, `tests/test_cats_first_set.py`, `tests/test_cats_bot_game.py`, `tests/test_cats_server_{core,board,refusals,smoke}.py`, `tests/cards/cats/test_cats_cards_{census,moods,commanders}.py`.
  - `scripts/ladder.py` and `src/ai/core/bench.py` (`run`'s output: `fire`, `set_summary`; `--a` equal to `--b` is the balance mode).
  - `.claude/commands/new-game.md` (the path list `:44-50`, Agent 4 `:125-131`, Stage 10b `:228-265`, `:278`), `build-decks.md` (pre-flight `:59-95`, the tournament `:169-190`), `ng-plus.md` (game inference and sanity check `:66-104`, P1 `:312-365`, P1.5 `:367-410`), `ultra-loop.md` (`:22-100`), `brainstorm-variants.md` (`:23-72`).

## Files you own

- `src/server/modes/cats.py`: the bot seats (`setup_game`, `_bot_move`, the docstring), `_forced_claim` reading the core. Nothing else in it.
- `src/ai/cats/*` (`bot.py`, `hard.py`, `plans.py`, `port.py`, `registry.py`): the wall ceiling, the legacy rungs' deletion, `_forced_gain` on the core's function, and Hard's hot spots only if criterion 5 needs them.
- `src/engine/cats_core.py`: `forced_claim`; `_active` and `CatsState.spec` only if criterion 5 needs them. No rule changes.
- `src/engine/__init__.py`.
- `src/cards/cats/CATS/decks.py`, `moods.py`; `commanders.py` only if the retune changes Gary.
- Deleted: `src/ai/cats_adapter.py`, `tests/test_cats_legacy_bot.py`, `tests/ai/cats/test_legacy.py`.
- `tests/ai/cats/*` (existing and new), `tests/test_cats_*.py` (existing and new), `tests/cards/cats/test_cats_cards_{census,moods,commanders}.py` (only for cards the retune changes or cuts).
- `.claude/commands/{new-game,build-decks,ng-plus,ultra-loop,brainstorm-variants}.md`.
- Your report: `docs/draft-door/wave-6/reports/CATS-10.md`.

## Scope against the plan's row

- **`scripts/play/cats_tournament.py` is already gone** (CATS-5, `63564cf7c`). Only `decks.py:6` names it; that line is rewritten.
- **The bar is read again on the retuned decks.** CATS-7 met it on the decks of its time. The decks this unit serves are new, so the criteria a deck can move (1, 2, 3a, 3b, 5) are read again on them, with the legacy rung still present, and the legacy bot is deleted after (step 7). PLAN §1.10's numbers and readings, unchanged.
- **The hidden-card search is rebuilt.** §5's Cats reading of 3a compares Hard with "a search that reads the hidden cards" on the same seeds. Its script (`ceil_seed1.py`, in the run's scratch folder under `hd/w4/_close/mend/catsceil/`) was lost when the Mac's temp folder was emptied on 2026-12-15 (the scratch README); it is in neither the repository nor the coordinator's recovered scratch (the checker looked, 2026-12-15). Look once in the suite box's tool folder; else rebuild it from CATS-7's report and match the recorded readings on the base decks before you use it (step 6).
- **The card behavior tests of a changed card.** The retune changes the three Moods' printed text (their text is rendered from their effects) or cuts them from every deck. Their behavior tests (`tests/cards/cats/test_cats_cards_moods.py`) and the census's count of served cards (`test_cats_cards_census.py`, 56) follow, so those files are yours for those cards. Gary's are yours only if he changes. Keep `served_payload`'s name and signature: CATS-9's wiki test imports it.
- **The corpus seeds are not yours.** A new bot changes the Cats walks. You name which seeds hold every frame at your head (step 5); the wave's integration re-walks and sets `CORPUS_SEEDS` (`tests/play/test_walk_cats.py:102`) and the corpus vitest's seed list, as wave 5's landing did (§4.2).
- **No client file.** The board reads only the payload (CATS-8: "the board needs nothing to seat a new bot").

## Decided already

- **3b stays open** (§4.13, the coordinator): Hard against Regular read 0.564 on run seed 1 against 0.55; it is read again on the retuned decks and reported. It does not hold the swap.
- **3a is read pooled** (§1.10, "A margin under 0.05 is read on a pooled run"): at least 1,000 pairs over run seeds fixed before the run and never tuned on; for Cats, the share at least 0.95 and within 0.02 of the hidden-card search on the same seeds.
- **Criterion 5** is Hard's p95 under 50 ms on the reference machine, read through `Meter` in a test of the served bot (§4.14 item 24), not through `bench`'s timing.

## Do not touch

- `src/ai/core/*`, `scripts/ladder.py`, `tests/time_bounds.py`, `tests/test_time_bounds.py`, `tests/ai/core/*` (CORE-4 and CORE-5's). A core change you need goes in your report.
- Every frontend file; `src/wiki/*`; `tests/cards/cats/` but the three files above; `src/cards/cats/__init__.py` and `CATS/__init__.py` (CATS-9's).
- `src/server/routes/*` (SCP-8 holds `bot_game.py` and `match.py`'s SCP branches; the Cats branches need no change: they read the deck keys, and the mode seats the bots), `src/server/session.py`, `src/server/modes/base.py`, `tests/server/*`, `tests/play/*`, `tests/fixtures/**`.
- The core's rules, but for what step 4's retune does to card data. `tests/test_cats_core.py`'s test ids: CATS-9's wiki names them as proofs, so rename or delete none (add tests freely).
- The six deck names (`frontend/src/draft/cats.ts`, CATS-9's file, lists them) and each deck's archetype.
- `tests/ai/cats/puzzles.yaml`'s positions, `expect`s and `avoid`s, except as §4.2's "Puzzle files move with the change" allows for a card the retune changes, with the reason.
- `src/ai/clankers_adapter.py:84` and `scripts/play/clankers_tournament.py:6` (Clankers' files, comments that name the Cats legacy files): report them.
- `CLAUDE.md`.

## Change

Paths: `<run scratch>` is the run's scratch folder, whose full path the run's prompt gives. `<scratch>` is your own folder in it, `hd/w6/CATS-10/`; make it, and keep `notes.md` there as you go.

Do the steps in this order. Commit each green step on its own. The bar runs (step 6) need the legacy bot; it is deleted after them (step 7).

### Step 0. Record the cut

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core tests/play/test_walk_cats.py` passes. Keep the output.
2. `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.base.json`, and walk seeds 0 to 15: `python3 -m tests.play.walk cats --seed 0 … --seed 15 --out <scratch>/walk.base`.
3. `ruff check --select F --output-format concise` on every Python file you will edit; keep the counts.
4. Reproduce each open item (the table under "Open items") and keep the output.
5. A Regular self-play digest (CATS-7's form: 216 games through the registry, every event list hashed) and a Hard digest (`ladder.py run --game cats --a hard --b regular --pairs 20 --run-seed 101`, each game's `digest` and outcome), for proving later that a speed change changes no choice.

### Step 1. `forced_claim` in the core (`src/engine/cats_core.py`, `modes/cats.py`, `plans.py`)

`cats_core.forced_claim(state, seat, card, …)`: the pile a trick won with `card` would be claimed into when the claim is forced, and the cards claimed; None when such a win's claim would be free. Rule 6 is the one rule (`_claim_piles`, `:615-628`); the function reads it and builds the claim the way `apply` would. The shape is yours (CATS-8 proposed `forced_claim(state, seat, card) -> (pile, cards) | None`; CATS-7 proposed a `claim_gain(state, seat, cards, pile) -> int`). It must answer the three cases `_forced_claim` (`modes/cats.py:339-369`) handles today: a Counter whose card wins the real trick (the cards `apply` claims, the card alone after a Trinket Pounce), a Counter whose card loses (the real Pounce card and the card), and a Pounce, where the other card is not known (say in its docstring what it assumes then; today two copies of the card).

- `_forced_claim` reads it, and builds no `Trick` or `CatsState` of its own. `_laid` stays if the points still need it.
- `plans._forced_gain` (`:221-232`) reads it too, if it can with no change to Regular's choices: the step-0 Regular digest is unchanged. If it cannot, leave it and say why.
- Proof: `tests/test_cats_server_board.py` passes unchanged (its forced-preview tests are the contract); a recording at this commit equals `cats.base.json`; new core tests of `forced_claim` on the three cases and on Snack full (Attention).

Commit.

### Step 2. A light `src/engine/__init__.py`

`import src.engine.cats_core` runs `src/engine/__init__.py`, which imports the whole interceptor engine (`game`, `pipeline`, `depths`, …, 258 lines). Make the package light: its names load when first read (a module `__getattr__`, PEP 562, over a table of name → submodule), so `from src.engine import Game` keeps working for all 677 import lines and `import src.engine.cats_core` loads nothing else. `__all__` and `dir()` keep the names. Search for anything that relies on the package's import side effects (a card registry filled at import, a print, a module patched through `src.engine.<name>`), and say what you found.

- **Regression test** (`tests/test_cats_core.py`, beside the purity test at `:845-849`): a subprocess that runs `import src.engine.cats_core` and plays one game loads no module of `src` but `src`, `src.engine` and `src.engine.cats_core`. It fails at the base (the list is long).
- Proof: `python3 -c "import src.server.main"`; the full suite at the end (suite_diff) shows no other change.

Commit.

### Step 3. The server seats the new bots (`modes/cats.py`, `src/ai/cats/bot.py`, `hard.py`)

1. **Levels.** `easy` and `medium` seat `Bot(seat, "regular", rng)`; `hard` and `ultra` seat `Bot(seat, "hard", rng)` (Ultra spawns no agent in Cats, SRV-2). Rewrite `_BOT_LOGIC_FOR_LEVEL`'s comment and the module docstring (`:12`, `:43-45`).
2. **One bot per session and seat, for the whole game.** Hard keeps what its seat has seen (`Hard.memory`), so `setup_game` builds each bot seat's `Bot` once, keeps it on the session (no fork may copy it, as `registry.Match` keeps bots off the game), and `_bot_move` calls `decide` at every decision of that seat, one-card plays included (CATS-7's "Breaks for others"). The bot gets a `CatsGame` around the session's state (`port.CatsGame`), and the move it returns is the action `PORT.legal` lists; the server applies it through the same `_take` as a person's move, so the log and `last_trick` are written as today.
3. **Its seed.** Each bot's `rng` comes from the session's seed (the core's seed is one draw from `_get_rng(session.game.state)`, `:417`), through `src/ai/core/seeds` (`bot_rng`, `seed_for`) with the seat in the key, never the global `random`. Two sessions created with one `rng_seed` play the same game.
4. **The wall ceiling** (§1.4). Hard spends a step budget and measures no time, so a slow host could hold a person's request. Give `Hard` an optional deadline, read between worlds of its search (and of its reading of the other seat's plays): past it, Hard decides on the worlds it has rolled out, or plays Regular's choice if it has fewer than `HARD.min_worlds`. Only the server passes a deadline; the ladder, the tests and every measured run pass none, so measured runs stay deterministic. The ceiling's value is a named constant in `src/ai/cats/` with its reason (a guess to start from: several times the 50 ms target, so it binds only on a slow or loaded host).
5. **The live-session fork test** (§1.3; `tests/ai/cats/test_fork.py`, whose docstring `:1-7` says it waits for this unit). Through the server's own path (`create_match`, `start`, `handle_action`), play a human-against-bot match to a state where the person owes the move. Take exactly what `_bot_move` hands the bot, fork it as the bot does (`fork_for_seat`) and as `fork` does, and assert: no object reachable from the fork is a `GameSession`, an asyncio future or event, a socket, a `Bot`, or the session's `Game`; stepping the fork two rounds leaves the session's state and its `state_digest` unchanged; `assert_fork_is_cheap(fork_cost(…))` at round 8, through `tests/time_bounds.py` as CORE-4 leaves it. Update the docstring.
6. **Tests** (a new `tests/test_cats_served_bot.py`, or in the server test files you own):
   - **Regression test: a served Hard seat answers from its own view.** Two sessions at `hard` with one seed, at the same position behind the session (built with `cats_core.position`, as CATS-8's server tests do), that differ only in the person's hidden hand (and library order). The bot seat's next move is the same in both. Use PUZ-cats' twin pair (`cats-hidden-hand-holds-a-zero` and `cats-hidden-hand-holds-only-high-cats`, `tests/ai/cats/puzzles.yaml`), where legacy Hard's Pounces differ: the test fails at the base, where the served Hard is the legacy tier.
   - A seeded match at `medium` and one at `hard` each replay: two sessions with one `rng_seed` send the same states (ids renumbered), under two `PYTHONHASHSEED`s for one of them (as `test_cats_server_core.py:390` does).
   - The bot object of a seat is the same at round 1 and round 9.
   - With the ceiling forced to 0, a Hard seat plays Regular's choice and the game goes on to its end.
   - **Criterion 5 on the served bot:** play at least 10 seeded matches, `hard` against a person whose moves a seeded script makes, through the server's path; time each Hard `decide` in its own `Meter` part (`tests/time_bounds.py`), and assert the p95 of the decisions' `reference_ms` is under 50. Print p50, p95, the count and the load average. If it is not under 50, step 3b below.
   - `tests/test_cats_bot_game.py` passes (Watch-bot and Ultra now play the new bots).

   **3b, only if criterion 5 misses.** About 40% of a Hard decision is `cats_core._active` and `CatsState.spec` (CATS-7's profile). Make either faster with no change of any choice: the step-0 Regular and Hard digests are unchanged, game for game. Lowering `HARD.steps` changes Hard's choices, so it is a new design: it needs the coordinator's word first (CATS-7 measured `steps=540` at 0.580 against Regular on its first design).

Commit.

### Step 4. The retune, with Hard on both seats (`decks.py`, `moods.py`, `commanders.py`)

PLAN §1.10, "Balance comes after", and the owner's standing words: decks are retuned only with the new Hard on both seats; every deck is a pinnacle of its archetype; a weak deck is lifted and a dominant one trimmed, never left. The design is yours, on evidence, and each change is reported with its reason.

1. **Measure first**, on tuning seeds only: `nice -n 19 python3 scripts/ladder.py run --game cats --a hard --b hard --pairs 50 --run-seed <s>` for run seeds 201 to 210. Each run's `set_summary` gives each deck's win rate, `matchup` each pairing's, and `fire.hard.never_played` the served cards Hard never played. Pool the ten runs (500 pairs). Never tune on run seeds 1 to 130: 1 and 111 to 130 are the bar's held-out seeds (step 6), 2 to 6 the balance's (step 5), 101 to 110 CATS-7's tuning seeds.
2. **The three Moods.** As Counter each wins only against a Pounce worth 0 (reproduce it with `cats_core.decide_trick` on a Value-0 Pounce and a Value-1 Pounce). Rework each into a Counter rule that does something (the core's tests, `cats_core.py:124-126`: lowest, highest, fewer in hand, more pile cards, fewer pile cards, and a second test), or cut it from every deck and fill its slot. A cut card stays in the set (`test_cats_cards_text.py` counts the set's 56); a served-card count that drops changes `test_cats_cards_census.py`'s 56, which you update. A reworked card's behavior test follows its new text (`test_cats_cards_moods.py`, new `text_sha` and `covers`).
3. **Gary.** Weigh his `SneakyPrinted` in Shadow Cats and Naptime Denial on the measurements: keep him, change his effect (`commanders.py`, and his behavior test), or change what his decks hold. Report the numbers that chose it.
4. **The decks**, until every deck's pooled win rate is between 0.40 and 0.60 and Hard plays every served card. A slot's value is measured by swapping the deck back, not by neutering the card in place (an in-deck A/B hides what the displaced card was worth). Keep each deck's name, archetype and Commander unless the evidence says the Commander must change; say which. `tests/test_cats_decks.py` (deck legality) passes.
5. **`decks.py:1-6`**: six decks, and how they are measured (`scripts/ladder.py run --game cats --a hard --b hard`), with no named script that does not exist. Every archetype paragraph says what is now true.
6. **Puzzles.** `tests/ai/cats/test_puzzles.py` passes. A position that names a changed card moves only as §4.2 allows, with the reason.

Commit each kept deck set with its tuning numbers in the message.

### Step 5. The balance, confirmed on held-out seeds

On run seeds 2 to 6, 200 pairs each (1,000 pairs, 2,000 games), Hard on both seats, played once with the decks step 4 kept. Report each deck's win rate with its 95% interval (a bootstrap over pairs, as `bench.bootstrap` does) and its games. The proof: every deck's win rate is between 0.40 and 0.60, and `fire.hard.never_played` is empty for every deck (§3.5 check 5), or each card left is named with why. A deck whose interval reaches outside the band is reported with its numbers; a deck whose rate is outside it fails the proof. Runs over 10 CPU-minutes go to the suite box (rules below).

Also walk seeds 0 to 15 at this commit (`--out <scratch>/walk.head`) and name which seeds hold the seven frames `tests/play/test_walk_cats.py::test_the_corpus_seeds_hold_every_frame_the_vitest_reads` checks, with the fewest seeds that hold all of them, for the integration.

### Step 6. The bar on the retuned decks (legacy still present)

PLAN §1.10, read as §1.10 and §5 say it for Cats, each run once, with the Hard and the decks of your head:

| Criterion | Run | Met when |
|---|---|---|
| 1 | `ladder.py run --game cats --a hard --b legacy --pairs 200 --run-seed 1` | share ≥ 0.60, lower bound ≥ 0.55 (`ladder.py bar --vs-legacy`) |
| 2 | the same run's deck table | no deck flagged by Holm at 5% |
| 3a | `--a hard --b random`, run seeds 1 and 111 to 130 (200 + 20 × 50 = 1,200 pairs), and the hidden-card search on the same game seeds | pooled share ≥ 0.95, and the search's share minus Hard's at most 0.02 (paired bootstrap over pairs, as CATS-7's `paired.py` did), both on the 1,200 pairs |
| 3b | `--a hard --b regular --pairs 200 --run-seed 1` | share ≥ 0.55, lower bound > 0.50; reported, open (above) |
| 4 | `tests/ai/cats/test_puzzles.py` | every position at Hard, the twin pair one choice |
| 5 | step 3's `Meter` test, at this commit | p95 < 50 ms on the reference machine; zero errors in every run |

Also the self-play floor (`--a hard --b hard --pairs 200 --run-seed 1`): its half-width beside the binomial 4.9 points.

**The hidden-card search.** Find the lost script first (above). If you rebuild it, build it from CATS-7's report: a one-ply search from the true state (it reads the other seat's hand and both libraries' order), 30 rollouts per legal action, every legal card and every legal claim, the other seat played as random-legal in the rollouts; the parts the report does not say (your own seat's policy in the rollouts, ties) are guesses you name. Prove the rebuild on the base decks before you use it: at your cut, before step 4's decks, run it on run seed 1, 200 pairs; CATS-7 and the landing read 0.976 (390 won, 9 lost, 1 drawn) there, and on seeds 111 to 130 0.968. A rebuild whose interval does not hold those numbers is not the reference; report it and stop that criterion.

**When a criterion is not met** on the retuned decks: report the measurement (share, interval, per-deck table, outcomes), never a lowered bar or a shorter run. The coordinator decides whether the swap goes ahead; do not delete the legacy bot (step 7) until the report says which criteria hold.

### Step 7. The legacy bot goes (callers first, then the deletion, one commit)

1. **Callers.** `git grep -n -e "ai/cats_adapter" -e "ai\.cats_adapter" -e CatsAIAdapter HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md` (a bare `cats_adapter` also matches `_build_cats_adapter` in `src/engine/cats.py:6` and `src/engine/mode_adapter.py:929`, `:954`, which are not the legacy bot) at your cut prints, besides `src/ai/cats_adapter.py` itself: `src/ai/cats/registry.py:14`, `:17`, `:28`, `:44`; `src/server/modes/cats.py:403`, `:425` (gone after step 3); `tests/ai/cats/test_legacy.py:6`, `:14`; `tests/test_cats_bot_game.py:7`; `tests/test_cats_decks.py:11`, `:58`; `tests/test_cats_first_set.py:13`, `:39`; `tests/test_cats_legacy_bot.py:1`, `:15`, `:29`, `:69`, `:79`, `:95`; `tests/test_cats_smoke.py:11`, `:22`, `:39`, `:48` (the checker ran it at `910384974`: exactly these). `src/ai/clankers_adapter.py:84` names `cats_adapter.player_id` in a Clankers comment that the grep does not print; it is not yours: report it.
2. **The registry.** `BOTS` loses `legacy`, `legacy-medium`, `legacy-easy` and the `Legacy` wrapper; the docstring says what is left (`random`, `regular`, `hard`). `bench.bar` then has no `legacy` run to judge for Cats; step 6 is the record. `tests/ai/cats/test_registry.py:14` and the two legacy tests (`:39-53`) follow: the replay test runs `regular` against `random` with the global `random` perturbed.
3. **Tests that play whole games with the legacy bot** (`test_cats_smoke.py`, `test_cats_decks.py`, `test_cats_first_set.py`) play them with the registry's `regular` (or `random`) through the port. A test whose only subject is the legacy bot (`tests/test_cats_legacy_bot.py`, `tests/ai/cats/test_legacy.py`, `test_cats_smoke.py`'s Easy and pile-choice tests) is deleted, and each deleted id is listed with what now covers its subject, if anything. `tests/test_cats_bot_game.py:7`'s docstring names the old class; reword it.
4. **Delete** `src/ai/cats_adapter.py`.
5. **Proof grep:** the command above prints nothing at your head. At your cut it prints exactly the lines this step removes (step 3 removed `modes/cats.py`'s two).

Commit.

### Step 8. The skills find a game through its registry (§2.6, ask 10's default)

Rewrite each command's discovery step once, so that a game with `src/ai/<game>/registry.py` is found and driven through `scripts/ladder.py` (and `weights.json` where the game has one), and any other game keeps the legacy layout. Later swap units then delete their legacy files without editing these commands.

- **`build-decks.md`** (pre-flight `:59-95`, the tournament `:169-190`): for a registry game, candidate decks join the served deck table the registry's `pairings()` reads (in a scratch branch), and the evaluation is the ladder's balance mode (`--a hard --b hard`) read from `set_summary`, `matchup` and `fire`.
- **`ng-plus.md`** (`:66-104`, P1 `:312-365`, P1.5 `:367-410`, P2 `:413`): a registry game's deck step and its fire census go through the ladder; the variant tournament and bias presets do not exist for it, and the command says so in one line and skips those stages for it.
- **`ultra-loop.md`** (`:22-100`) and **`brainstorm-variants.md`** (`:23-72`): both tune bias presets, which a registry game does not have. For such a game the command says in one line that its bot is tuned in `src/ai/<game>/` and measured with `scripts/ladder.py`, and stops (ask 10: retiring a command is the owner's call; this only stops it on a game it cannot drive).
- **`new-game.md`**: the path list (`:44-50`) and Agent 4 (`:125-131`) build the new game's bot as `src/ai/<engine>/{port,bot,registry}.py` on `src/ai/core` with `src/ai/cats/` as the template (a port, a Regular rule bot, a registry the ladder loads), not from `hearthstone_adapter.py` and `minecraft_adapter.py`. Stage 10b (`:228-265`) asks for `frontend/src/draft/<game>.ts` (its `rack`: `subtitle`, `stat`, `pickerStats`, the `RackCopy` type in `frontend/src/draft/index.ts`) and leaves `engineMeta.ts` only its `ix`, `completeness` and `leadEngine` (`engineMeta.ts:26`); `:278` says the same (MC-3's find, §4.10 item 107).
- Every path a command names exists or is a `<game>` pattern: `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` passes.

Commit.

## Open items the planner gave this unit

Reproduce each at your cut first, and keep the output.

| # | Item | Found by | Step | Reproduce |
|---|---|---|---|---|
| §4.14 9 | The served Hard is the legacy tier, which reads the hidden hand | CATS-7 | 3 | `tests/test_cats_legacy_bot.py::test_hard_reads_the_hidden_hand_…` passes; `modes/cats.py:425` seats `CatsAIAdapter` |
| §4.14 24 | Criterion 5 has no reading on the reference machine | CATS-7's verifier, the landing | 3 | CATS-7's p95 was `bench`'s wall time (43-49 ms; 81-90 ms at load 10-15) |
| §4.14 42 | A public `forced_claim`; Hard's hot spots | CATS-8, CATS-7 | 1, 3 | `modes/cats.py:366-367` builds a `Trick` and a claim state by hand (`dataclasses.replace`); `plans.py:224` builds a `CatsState` the same way |
| §4.12 12 | `decks.py:1-6` says 4 decks and names a deleted script | CATS-5 | 4 | read the lines; `ls scripts/play/cats_tournament.py` fails |
| §4.12 13 | The live-session fork test of §1.3 | CATS-6 | 3 | `tests/ai/cats/test_fork.py:6` |
| §4.12 5 | Gary's `SneakyPrinted` weakens his own decks' bluffs | CATS-6 | 4 | under Sneaky with Gary, `cats_core.decide_trick` compares Whispertoes at 2 and The Shadow Loaf at 1 |
| §4.10 11 | Three Moods win as Counter only against a Pounce worth 0 | CATS-4 | 4 | `decide_trick` with each as Counter against a Value-0 and a Value-1 Pounce |
| §4.10 7 | A Cats purity check needs a light `src/engine/__init__.py` | CATS-4 | 2 | the module list a subprocess prints after `import src.engine.cats_core` |
| §4.10 107 | `/new-game`'s Stage 10b asks for the wrong files | MC-3 | 8 | `new-game.md:230`: `engineMeta.ts`'s `META` takes only `ix`, `completeness`, `leadEngine` (`engineMeta.ts:26`) |

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` passes, twice, with the same outcomes. CATS-9's `tests/cards/cats/test_cats_cards_wiki.py` (merged at your cut) is among them and passes.
2. **Each regression test bites.** The served Hard's own-view test and the light-package test each fail at your cut and pass at your head (§4.2's form: `git diff <cut>..HEAD -- <source files> | git apply -R`, run, `git checkout -- <files>`). Paste both runs.
3. **The fork.** The live-session test passes: the reachable-object check, the unchanged digest, and `assert_fork_is_cheap` at round 8 with its reading.
4. **Criterion 5.** The `Meter` test's p50, p95 and count, with the load average.
5. **The balance.** Step 5's table: each deck's win rate, interval and games on run seeds 2 to 6; the fire census. Step 4's tuning table beside it, and each deck change with its reason.
6. **The bar.** Step 6's table, filled in, with `ladder.py bar`'s output, the search's line on the base decks and on the pooled seeds, and the Cats reading of 3a worked out in numbers.
7. **The deletion.** Step 7's grep prints nothing at your head; `python3 -c "import src.ai.cats.registry, src.server.main"` exits 0.
8. **The light package.** `python3 -c "import sys, src.engine.cats_core; print(sorted(m for m in sys.modules if m.startswith('src')))"` prints `['src', 'src.engine', 'src.engine.cats_core']`.
9. **The commands.** `tests/test_tool_paths.py` passes; each command's new discovery step quoted in your report.
10. **No choice changed by a speed change** (only if step 3b ran): the step-0 digests, equal game for game.
11. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base <your cut> cats` exits 0.
12. **Lint.** `ruff check --select F --output-format concise` on every Python file you changed: no finding step 0's counts lack.
13. **suite_diff** (PLAN §2.1), at your last code commit, against the base files the run's prompt names for your cut. Each difference is one of: your new ids, all passed; the deleted ids (with `--deleted` for the two deleted test files), each named with what covers its subject; `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]` and `tests.play.test_walk_cats::test_the_committed_corpus_is_a_fresh_walk[*]` (and the frames test, if the new play loses a frame), changed on purpose (below); anything else, named with its cause. Rerun each differing id twice at your cut and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- The core's rules (but the card data step 4 changes) and every card's text but the retuned cards'. `tests/cards/cats` passes; `test_cats_cards_text.py` (every text is its rendering) unchanged.
- Regular's choices (CATS-6's policy, the rollout policy and the bar's baseline): the step-0 Regular digest is unchanged by steps 1 and 3 (it changes with step 4's decks, as every game does).
- Hard's choices, but through the deadline, which only the server passes: a Hard run through the ladder replays game for game after steps 1 to 3.
- What the server sends, key for key: the `cats` payload and `mode_state`'s fields keep their names and types (the board reads them). Only the bot's moves, and so the games, change.
- The port's protocol (`tests/ai/cats/test_port.py`, `test_redeal.py`, `test_hard.py` pass).
- `served_payload`'s name and signature; `tests/test_cats_core.py`'s test ids.

## Recordings

Seating the new bot and retuning the decks change how Cats plays, so `tests/fixtures/client_state/cats.json.gz` and the Cats corpus (`tests/fixtures/corpus/cats/seed-{0,3}.json.gz`) differ from fresh runs.

- Record to scratch at your cut (step 0) and at your head: `python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.head.json`. Name the first differing snapshot of each and its cause (the bot's first move, or the dealt decks), and check that no key or value type of the payload changed. List `test_client_state_matches_recording[cats]` as changed on purpose.
- Walk the corpus seeds to scratch at your head and name the differences; list the corpus ids as changed on purpose. Give the seeds that hold every frame (step 5).
- Commit no recording and no corpus (§4.2). The wave's integration re-records, re-walks with `--write` and sets the corpus seeds.

## Rules every wave-6 unit follows

- **Base.** A late unit: `hd-w6-all` at the commit the coordinator cuts you from, once CORE-4 has merged there; the report names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`; cone mode keeps root files such as `ARCHITECTURE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it, and you start no server.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Ladder runs and probes run one at a time under `nice -n 19`; time the first 4 pairs of each. A run over 10 CPU-minutes goes to the Linux suite box: a copy of `<run scratch>/hd/remote_suite.sh` in your scratch folder with its run line changed to the ladder command, one run at a time, at the box's low priority, as SCP-6 and CATS-7 did; leave everything else on the box alone. Start no long-lived process. A live session in a test is closed in the test. Never stop a process by pattern. A time bound is read through `tests/time_bounds.py`, and one a game comes near is read on the reference machine (§4.2).
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree (step 7's command). A hit in a file you do not own stops that deletion, unless this brief names it as left; report it.
- **suite_diff on one machine.** The run's prompt names the base files for your cut (the wave's base run is `<run scratch>/hd/base6/base.xml` and `base_direct.txt`, at `910384974` on the Linux suite box, pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`; for a late unit the coordinator names the run of `hd-w6-all` at the cut, or tells you to diff against base6 and name the merged early units' differences from their reports). Make your head's files after your last commit: `SUITE_TOOLS=<run scratch>/hd/base6 <run scratch>/hd/remote_suite.sh <your worktree> <scratch> after`, then `python3 <run scratch>/hd/base6/suite_diff.py` on the two. Compare a Linux run only with a Linux run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, JSON runs and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The cut's commit, then the commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed; the files deleted.
- Each proof: the command and the last lines of its output; the cut's run beside the head's for each regression test.
- Step 0's reproductions.
- As built: `forced_claim`'s signature and its three cases; the light package's mechanism and any import side effect found; the server's bot seats (levels, where the bots live, their seed, the ceiling's value and why); the live-session fork test's reading.
- The retune: each deck's list change, each Mood's new text or cut, Gary's outcome, each with the tuning numbers that chose it; step 5's balance table and the fire census.
- The bar on the retuned decks: every criterion with its numbers, the search's provenance (found or rebuilt, and its reading on the base decks), the floor.
- Criterion 5: p50, p95, count, load; and whether step 3b ran.
- The recording and the corpus: the first difference of each with its cause; the seeds that hold every frame.
- Every test id added, deleted (with what covers its subject) or changed, with the reason.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each. Include: `src/ai/clankers_adapter.py:84` and `scripts/play/clankers_tournament.py:6` (Clankers' comments naming deleted Cats files); anything the commands need from a later swap unit; a core change you needed.
