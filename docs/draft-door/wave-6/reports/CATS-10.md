# CATS-10 report: the Cats swap

Unit CATS-10, wave 6, a late unit. Branch `hd-w6/CATS-10`, cut from `hd-w6-all` at
`b536b3938bb97a92b379ffd7048b9f14e968a22c` (CORE-4, CORE-5 and CATS-9 merged there). `<scratch>` is `hd/w6/CATS-10/`
in the run's scratch folder; every file named below is there unless it is a repository path.

## What a player or a caller sees now

- A Cats match at Easy or Medium seats `Bot(seat, "regular", rng)`; at Hard or Ultra, `Bot(seat, "hard", rng)`. A bot
  seat gets one bot for the whole game, built in `setup_game` from the core's seed and the seat
  (`bot_rng(seed_for(seed, "cats bot", seat))`) and kept on the session (`_cats_bots`). At each of its decisions it is
  handed a `CatsGame` around the session's state, and its action is taken through `_take` as a person's move is. No
  served bot reads a hidden card. Two matches with one `rng_seed` send the same states, at Medium, and at Hard while
  no decision reaches the server's ceiling.
- A served Hard decision stops at `hard.SERVER_CEILING_S = 0.25` s of wall time; nothing else passes a deadline, so
  every measured run replays.
- The six decks are retuned with Hard on both seats. On held-out run seeds 2 to 6 every deck wins 0.449 to 0.575 of
  its games, and Hard plays every served card. The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare
  each decide a Counter by a test of their own. Gary the One-Eyed Tabby looks at the other hand before a round he
  starts behind.
- `src/ai/cats_adapter.py`, `tests/test_cats_legacy_bot.py`, `tests/ai/cats/test_legacy.py` and the registry's three
  `legacy` rungs are gone.
- `import src.engine.cats_core` loads `src`, `src.engine` and `src.engine.cats_core` and nothing else.
- `cats_core.forced_claim(state, seat, card, other=None)` says where a forced claim goes; the server's preview and
  Regular read it.
- `/build-decks`, `/ng-plus`, `/ultra-loop` and `/brainstorm-variants` find a game with `src/ai/<game>/registry.py`
  first and drive it through `scripts/ladder.py`; `/new-game` builds a new game's bot on `src/ai/cats/`.

## Commits (cut `b536b3938`)

| Commit | Step |
|---|---|
| `37119bee4` cats core: forced_claim says where a forced claim goes; the server and Regular read it | 1 |
| `590858ca3` engine: src/engine/__init__.py loads its names when first read | 2 |
| `3656b8fba` cats server: seat the new bots, one per seat for the game, from the session's seed, Hard under a wall ceiling | 3 |
| `7fef8ff74` commands: a game with src/ai/<game>/registry.py is found and driven through the ladder | 8 (committed before 4-7: it depends on none of them) |
| `49fc4172d` cats cards: the decks retuned with Hard on both seats; three dead Moods and Gary reworked | 4 |
| `9132b8ae0` cats: the legacy bot goes; its callers play the registry's Regular through the port | 7 |
| `eddc3ccc7` cats tests: the replay tests of served games turn the server's wall ceiling off | the suite box's one unexpected difference (proof 13) |
| this report | — |

Steps 5 and 6 are measures, not commits; they ran at `49fc4172d`.

## Files changed (`git diff --numstat b536b3938..eddc3ccc7`)

| File | + | − |
|---|---:|---:|
| `.claude/commands/brainstorm-variants.md` | 4 | 0 |
| `.claude/commands/build-decks.md` | 23 | 0 |
| `.claude/commands/new-game.md` | 42 | 38 |
| `.claude/commands/ng-plus.md` | 19 | 3 |
| `.claude/commands/ultra-loop.md` | 4 | 0 |
| `src/ai/cats/bot.py` | 9 | 2 |
| `src/ai/cats/hard.py` | 56 | 18 |
| `src/ai/cats/plans.py` | 6 | 6 |
| `src/ai/cats/port.py` | 4 | 2 |
| `src/ai/cats/registry.py` | 6 | 31 |
| `src/ai/cats_adapter.py` (deleted) | 0 | 385 |
| `src/cards/cats/CATS/commanders.py` | 4 | 2 |
| `src/cards/cats/CATS/decks.py` | 217 | 377 |
| `src/cards/cats/CATS/moods.py` | 6 | 3 |
| `src/engine/__init__.py` | 116 | 141 |
| `src/engine/cats_core.py` | 19 | 0 |
| `src/server/modes/cats.py` | 45 | 37 |
| `tests/ai/cats/test_bot.py` | 5 | 4 |
| `tests/ai/cats/test_fork.py` | 57 | 2 |
| `tests/ai/cats/test_legacy.py` (deleted) | 0 | 29 |
| `tests/ai/cats/test_port.py` | 3 | 2 |
| `tests/ai/cats/test_redeal.py` | 11 | 1 |
| `tests/ai/cats/test_registry.py` | 4 | 11 |
| `tests/cards/cats/test_cats_cards_commanders.py` | 12 | 10 |
| `tests/cards/cats/test_cats_cards_moods.py` | 24 | 18 |
| `tests/test_cats_bot_game.py` | 4 | 4 |
| `tests/test_cats_core.py` | 70 | 3 |
| `tests/test_cats_draws.py` | 7 | 1 |
| `tests/test_cats_decks.py` | 16 | 8 |
| `tests/test_cats_first_set.py` | 11 | 7 |
| `tests/test_cats_legacy_bot.py` (deleted) | 0 | 110 |
| `tests/test_cats_served_bot.py` (new) | 265 | 0 |
| `tests/test_cats_server_core.py` | 16 | 14 |
| `tests/test_cats_smoke.py` | 8 | 27 |
| `tests/test_cats_softlock.py` | 1 | 1 |
| `docs/draft-door/wave-6/reports/CATS-10.md` (new) | this file | |

No file outside "Files you own" changed.

## Step 0: the cut, reproduced

- `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core tests/play/test_walk_cats.py`: `664 passed in 95.80s` (load 13.5; `step0/tests.base.out`).
- `snapshot_recorder cats --out <scratch>/cats.base.json`: 28 snapshots; walks of seeds 0 to 15 in `<scratch>/walk.base/`.
- `ruff check --select F --output-format concise` on the 39 Python files to be edited: 0 findings in each but
  `src/engine/__init__.py`, which had 7 (F401: `PokemonType` and six `make_*` names imported and not in `__all__`).
- Digests (`<scratch>/probes/digests.py`): Regular self-play, 216 games through the registry (run seed 1, 108 pairs),
  every game's event digest and outcome: `19cabde1c8dd0677…`; Hard against Regular, 20 pairs, run seed 101:
  `b6f6ee151c8fbc72…`.

| Item | At the cut |
|---|---|
| §4.14 9 | `tests/test_cats_legacy_bot.py::test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces`: `1 passed`; `modes/cats.py:403` imports and `:425` seats `CatsAIAdapter`. |
| §4.14 24 | No Cats test reads a Hard decision's time (`git grep -n -e Meter -e time_bounds HEAD -- tests/ai/cats tests/test_cats_*.py` finds only `test_fork.py`'s fork cost). |
| §4.14 42 | `modes/cats.py:366-367` builds a `Trick` and a claim state with `dataclasses.replace`; `plans.py:224` builds a `CatsState` around a hand-made `Trick`. |
| §4.12 12 | `decks.py:1` says "4 decks × 30 cards" and `:6` names `scripts/play/cats_tournament.py`; `ls` of it: `No such file or directory`. |
| §4.12 13 | `tests/ai/cats/test_fork.py:6`: "The test against a live server session waits for CATS-10". |
| §4.12 5 | `decide_trick` with a Sneaky Pounce by seat 1 (`step0/open_items.out`): Whispertoes against Knives reads (9, 6) and wins; with seat 1 printed (Gary), (2, 6) and loses. The Shadow Loaf: (8, 6) wins, (1, 6) loses. The same against The Penumbra Twin and Midnight Pancake. |
| §4.10 11 | Each Mood as Counter against a Value-0 and a Value-1 Sleek Pounce: The Quiet Interrogation, Sudden Suspicion and The Inscrutable Stare (`CounterRule(test='highest')`) win against 0 only; Aggressive Loafing (more piles, then highest) against 0 only at equal piles; the other four win both. |
| §4.10 7 | `import src.engine.cats_core` loads 47 modules of `src` (`src.engine.attach` … `src.engine.warp`). |
| §4.10 107 | `new-game.md:230` asks for `subtitle`, `stat` and `pickerStats` in `engineMeta.ts`'s `META`, whose type is `Pick<LabEngineMeta, 'ix' \| 'completeness' \| 'leadEngine'>` (`engineMeta.ts:26`). |

## As built

### `forced_claim` (step 1)

`cats_core.forced_claim(state, seat, card, other=None) -> (pile, cards) | None`. It reads rule 6 (`_claim_piles`) and
builds the claim as `apply` takes it, the Pounce first. The trick's other card is `other` when given; else:

- at a Counter the seat owes, the Pounce on the table: `(pounce, card)` whether `card` wins the real trick or not
  (a losing card is priced as the win it would be);
- after a Trinket Pounce (rule 11: a forfeit), `card` alone;
- at a Pounce, a second copy of `card`: exact for what a pile scores by its count, off only where the unknown card's
  Category, its own pile effects, or a Trinket would count. The docstring says so.

None when the win's claim is the winner's choice. The server's `_forced_claim` is now two lines (`forced_claim`, then
`_laid`, which stays for the points) and builds no `Trick` or claim state. `plans._forced_gain` asks
`forced_claim(world, me, cid, other=cid)`, the two copies it always priced, and builds the scored state itself. The
Regular and Hard digests equal step 0's (`step1/digests.out`); `test_cats_server_board.py` passes unchanged; the
recording at this commit equals `cats.base.json` (`cmp`). Seven new core tests: the Counter that wins (Snack empty,
at 4 and full: `apply`'s own `Claimed`), the Counter that loses, the Trinket Pounce, the Pounce's two copies and
`other`, and a card that is not a Snack (None; one pile with room).

### The light package (step 2)

`src/engine/__init__.py` holds a table of each submodule and the names read from it, three renamed Depths constants,
and a module `__getattr__` (PEP 562) that imports a name's submodule the first time the name is read and caches it on
the package; any other public name that is a submodule (`src.engine.game`) loads the same way, and anything else is an
`AttributeError`, so `from src.engine import cats_core` still imports the submodule. `__all__` is unchanged and
`__dir__` lists every name. A check (`step1/engine_init.base.py` against the package) found the 149 names of the old
imports equal to the table, each the same object as its submodule's.

Import side effects searched for: the package's one is the event-loop policy (`_CompatEventLoopPolicy`, for tests that
call `asyncio.get_event_loop()` directly), and it stays at import. The handler registry
(`src/engine/pipeline/handlers/__init__.py:155-161`, `EVENT_HANDLERS.update(...)`) fills when `pipeline` is imported,
which `game.py` does, so every caller of the engine still gets it. No module-level print, no other registry filled
by the old imports, and no patch of a package-level name (`patch("src.engine.<Name>")` or `setattr` on the package)
in `src`, `tests` or `scripts`.

### The server's bot seats (step 3)

- Levels: `_BOT_LOGIC_FOR_LEVEL = {"easy": "regular", "medium": "regular", "hard": "hard", "ultra": "hard"}`.
- Where the bots live: `session._cats_bots`, player id to `Bot`, built once in `setup_game`. `_bot_game(session)`
  is `CatsGame(session._cats_state)`, the only thing a bot is handed; `_bot_move` maps its port action to the core's
  with `port.core_action` (made public; the port's `apply` calls it too) and takes it through `_take`.
- Seed: `bot_rng(seed_for(seed, "cats bot", seat))`, where `seed` is the core's seed, one draw from
  `_get_rng(session.game.state)`.
- The ceiling: `Bot(seat, difficulty, rng, ceiling=None)`; the server passes `hard.SERVER_CEILING_S = 0.25` s. Hard's
  `choose(game, deadline)` reads it before each world of its search and before each hand of its reading of the other
  seat: past it, the reading counts the hands dealt so far (nothing when none was), and the search decides on the
  worlds rolled out, or plays Regular's choice with fewer than `HARD.min_worlds`. A search draws its generators before
  its first world, so a cut leaves `rng` where the whole search would. Why 0.25 s: five times criterion 5's 50 ms;
  Hard's own work read 40-50 ms of wall time at p95 on this Mac at load 12-17 (CATS-7) and 81-90 ms at load 10-15
  (its verifier), so it binds only on a host several times slower, where a person would otherwise wait.
- Hard's choices are unchanged by the deadline's code when none is passed: the step-0 Regular and Hard digests are
  equal at `3656b8fba` (`step3/digests.out`).

### The live-session fork test (§1.3)

`tests/ai/cats/test_fork.py::test_a_fork_of_the_game_a_live_session_hands_its_bot_holds_nothing_of_the_session`: a
person against Hard through `create_match`, `start_game` and `handle_action` (Naptime Denial against Couch Empire),
played to round 8 with the person to move. The game `_bot_game` hands the bot there, forked by `fork` and by
`fork_for_seat(…, "p2", …)`: no object reachable from either (the file's `reachable` walk) is a `GameSession`, an
`asyncio.Future` or `Event`, a `socket.socket`, a `Bot`, the session's `Game` or the session (a session planted in the
game's `plays`, checked once by hand, is found by the same walk). Stepping the fork two rounds leaves `cats_state(session)` the same object
and its `state_digest` the same. `assert_fork_is_cheap(fork_cost(…))` at round 8: fork 0.148 ms and deep copy 0.431 ms of CPU here, fork per deep copy 0.355, the fork 0.145 ms of CPU on the reference machine (load 4.9); the second run of proof 1: 0.152, 0.414, 0.376, 0.144 (load 12.7). The bound is 15 ms and no slower than a deep copy.

### The retune (step 4)

All tuning ran on run seeds 201 to 210 (50 pairs each, 500 pairs, 1,000 games), Hard on both seats, through
`bench.run` as `ladder.py run --game cats --a hard --b hard` runs it (`<scratch>/probes/tune.py`; candidates applied
in-process from `<scratch>/cands/`). Regular on both seats (3 × 360 pairs) screened candidates first; it misread
Greg's Diary by about 0.06, so every kept set was read with Hard.

| Deck | Cut | H2 | H3 | H4 (kept) | H4, Gary's old effect | H4, the cut's three Moods |
|---|---:|---:|---:|---:|---:|---:|
| Couch Empire | 0.414 | 0.412 | 0.419 | **0.495** | 0.538 | 0.462 |
| Naptime Tyrants | 0.479 | 0.498 | 0.469 | **0.469** | 0.512 | 0.426 |
| Snack Rush | 0.659 | 0.550 | 0.534 | **0.484** | 0.522 | 0.494 |
| Shadow Cats | 0.339 | 0.546 | 0.529 | **0.493** | 0.336 | 0.514 |
| Greg's Diary | 0.529 | 0.425 | 0.518 | **0.511** | 0.571 | 0.568 |
| Naptime Denial | 0.561 | 0.532 | 0.518 | **0.500** | 0.450 | 0.539 |
| Never played | none | none | none | none | none | none |

H2 is the Moods, Gary and the swaps of Couch Empire (2), Shadow Cats (3) and Naptime Tyrants (3); H3 adds one Couch
Empire and two Greg's Diary swaps; H4 two more Couch Empire swaps. The base matchup that drove it: Snack Rush beat
Couch Empire 67-11 and Naptime Tyrants 56-23, Greg's Diary beat Shadow Cats 34-4 (`tune/base.out`).

**The three Moods** (`moods.py`), all Value 0 as before. (Corrected by the wave's closing after the verifier: this
said "each a Counter test no other Mood uses", which is false. Each takes another Mood's first test, and with a
Mood's Value at 0 a second "highest" test gives the tie to any Pounce worth more, so The Quiet Interrogation is a
strictly better Aggressive Loafing, Sudden Suspicion a strictly worse The Dignified Sulk, and The Inscrutable Stare a
strictly worse Sitting In The Box; open for the Cats track.)

- The Quiet Interrogation: "As Counter: more pile cards wins." It wins unless its seat is behind (a tie is the
  Counter's).
- Sudden Suspicion: "As Counter: fewer pile cards wins, then highest Value." It wins only while its seat is behind.
- The Inscrutable Stare: "As Counter: fewer cards in hand wins, then highest Value." It wins only with the smaller hand.

The Mood test the cut had (highest Value) gives the Mood's 0 a win only against a Pounce worth 0. With the cut's three
on the kept decks (last column), the decks spread 0.426 to 0.568; with the new three, 0.469 to 0.511. Couch Empire and
Naptime Tyrants, which hold The Quiet Interrogation and Sudden Suspicion, gain 0.033 and 0.043.

**Gary the One-Eyed Tabby** changes (`commanders.py`): "Before each round, look at your opponent's hand if behind."
(`Triggered(ROUND_START, PEEK, if_behind=True)`), in place of SneakyPrinted. The numbers that chose it: with his old
effect on the kept decks, Shadow Cats reads 0.336 and Naptime Denial 0.450 (last column above); with the look, 0.493
and 0.500. With no effect at all (a Regular screen at the cut), Shadow Cats rose 0.361 to 0.375 and Naptime Denial
0.528 to 0.558: SneakyPrinted cost his own decks. Both his decks keep him.

**The decks** (one copy each, in place, so every list keeps its order; each deck's name, archetype and Commander
stay):

| Deck | Out | In | Why |
|---|---|---|---|
| Couch Empire | The Bedraggled Earl, Pillow Princess | The Brigadier, The Brigadier | high Sleek for Yarn Ball and the default rule; Couch Empire lost to Snack Rush 11-67 |
| Couch Empire | Mittens McSophisticated | The Magnificent Bartholomew | the same |
| Couch Empire | Duchess Velvet, Mister Whiskers | Knocking Things Off Tables, The 3 a.m. Zoomies | two Counters that always win; with them Couch Empire rose 0.419 to 0.495 and its Snack Rush pairing from 19-61 to 34-45 |
| Naptime Tyrants | Window Perch | The Magnificent Bartholomew | a Territory Trinket in a Nap deck, for a Nap draw-2 |
| Naptime Tyrants | Marshmallow, That One Thing Off The Counter | Sergeant Snuggles, The Brigadier | trick winners for the Nap |
| Shadow Cats | A Single Crumb, Mittens McSophisticated | Knocking Things Off Tables, The 3 a.m. Zoomies | more Moods that win as Counter (its archetype) |
| Shadow Cats | Lord Tufts | Sergeant Snuggles | a trick winner |
| Greg's Diary | The Inscrutable Stare | Knocking Things Off Tables | its Stare rarely wins: Greg's Diary draws, so its hand is the larger |
| Greg's Diary | Mittens McSophisticated | The Magnificent Bartholomew | a late bomb |

Snack Rush and Naptime Denial keep their lists; Snack Rush fell from 0.659 to 0.484 as the others rose (three Regular
screens that each cut one of its cards, a Roast Chicken, a That One Thing or an Earl, read 0.633, 0.650 and 0.622
against its 0.622: its strength is its Cats, which the puzzle positions name). The swaps keep every card the
puzzle positions name in their decks. No card leaves every deck, so the census still counts 56 served cards.
`decks.py`'s docstring says six decks and the measuring command; every archetype paragraph and every card comment says
what the card does now.

Puzzles: `tests/ai/cats/test_puzzles.py`: `201 passed` at `49fc4172d`; no position moved.

### The balance on held-out seeds (step 5)

`ladder.py run --game cats --a hard --b hard --pairs 200 --run-seed <s>` for run seeds 2 to 6, one at a time here,
pooled by `<scratch>/probes/pool.py` (`step5.log`): 1,000 pairs, 2,000 games, 0 errors. The interval is a 95% bootstrap
over pairs of the deck's win fraction in each pair (1,000 resamples, as `bench.bootstrap`).

| Deck | Win rate | 95% interval | Games | Draws | Never played |
|---|---:|---|---:|---:|---|
| Couch Empire | 0.503 | [0.456, 0.550] | 700 | 4 | none |
| Naptime Tyrants | 0.451 | [0.398, 0.495] | 700 | 5 | none |
| Snack Rush | 0.493 | [0.444, 0.538] | 690 | 7 | none |
| Shadow Cats | 0.449 | [0.395, 0.492] | 650 | 6 | none |
| Greg's Diary | 0.575 | [0.528, 0.626] | 630 | 6 | none |
| Naptime Denial | 0.511 | [0.462, 0.562] | 630 | 4 | none |

Every rate is in 0.40-0.60 and `fire.hard.never_played` is empty for every deck: the proof passes. Three intervals
reach outside the band: Naptime Tyrants (low 0.398), Shadow Cats (0.395) and Greg's Diary (high 0.626), reported as
the brief asks. Greg's Diary reads higher here than on the tuning seeds (0.511); seeds 2 to 6 are never tuned on, so no
deck changed after this run. Its matchups: Greg's Diary beat Naptime Tyrants 75-35 and Naptime Denial 59-40.

### The bar on the retuned decks (step 6)

Every run once, one at a time here under `nice -n 19` (`step6.log`, `step6/*.json`): the ladder runs at `49fc4172d`,
the search at `9132b8ae0` (the same decks and bots; step 7 changed only the legacy rung and tests).

| Criterion | Run | Result | Met |
|---|---|---|---|
| 1 | `--a hard --b legacy --pairs 200 --run-seed 1` | 0.820 [0.786, 0.853]; 326 won, 70 lost, 4 drawn, 0 errors | yes |
| 2 | the same run's deck table | Couch Empire 0.828, Naptime Tyrants 0.836, Snack Rush 0.774, Shadow Cats 0.804, Greg's Diary 0.897, Naptime Denial 0.806; p = 1 for each, none flagged | yes |
| 3a (share) | `--a hard --b random`, run seed 1 (200 pairs) and 111-130 (20 × 50) | pooled 0.9571 [0.9487, 0.9650] over 1,200 pairs; seed 1 alone 0.960 [0.940, 0.978], 384-16 | yes |
| 3a (Cats reading) | the hidden-card search on the same games | variant B on the same 1,200 pairs: 0.9708 [0.9640, 0.9771]; Hard 0.9571 [0.9490, 0.9650]; the search minus Hard +0.0138, paired 95% interval [+0.0044, +0.0229] (`<scratch>/step6/paired_head.out`) | yes: at least 0.95, and 0.0138 behind the search, within 0.02 |
| 3b | `--a hard --b regular --pairs 200 --run-seed 1` | 0.559 [0.530, 0.588]; 222 won, 175 lost, 3 drawn | yes on this run (open by §4.13) |
| 4 | `tests/ai/cats/test_puzzles.py` | 201 passed: every position at Hard, the twin pair one choice | yes |
| 5 | the served bot's `Meter` test; errors | p95 31.10 ms on the reference machine over 161 decisions (at `eddc3ccc7`; the bot and decks are `49fc4172d`'s); 0 errors in every run | yes |

The self-play floor (`--a hard --b hard --pairs 200 --run-seed 1`): 0.472 [0.443, 0.502], half-width 3.0 points against
the binomial 4.9; 187 won, 209 lost, 4 drawn.

```
$ python3 scripts/ladder.py bar --vs-legacy <scratch>/step6/hard_vs_legacy.json --vs-random <scratch>/step6/hard_vs_random_1.json --vs-regular <scratch>/step6/hard_vs_regular.json
bar for hard (cats):
  pass        1 against legacy: hard against legacy: 0.820 [0.786, 0.853] over 200 pairs; needs >= 200 pairs, share >= 0.600, lower bound >= 0.550
  pass        2 every deck: no deck flagged
  pass        3a against random-legal: hard against random: 0.960 [0.940, 0.978] over 200 pairs; needs share >= 0.950
  pass        3b against Regular: hard against regular: 0.559 [0.530, 0.588] over 200 pairs; needs share >= 0.550, lower bound > 0.500
  not judged  4 puzzles: not judged here
  pass        5 errors: 0 errors in 3 runs; ms per call (not judged here): legacy p50 0.13 ms, p95 0.53 ms, a whole turn p50 0.31 ms, p95 0.65 ms over 1800 turns; hard p50 0.54 ms, p95 30.78 ms, a whole turn p50 0.05 ms, p95 32.07 ms over 1800 turns
bar exit 0
```

The bench's meter (CORE-4's, on the reference machine) read Hard's p95 at 30.8, 33.7, 32.8 and 30.3 ms in the runs
against legacy, Regular, Hard and random-legal.

**The hidden-card search.** The script was not found: the suite box's tool folder holds no `ceil*` file (looked once,
2026-12-17), and neither the repository nor the run's scratch has it. Rebuilt as `<scratch>/probes/ceiling.py` from
CATS-7's report and CATS-6's ("each legal action is played out 30 times, with Regular playing the seat and
random-legal the other seat. The action with the best mean result is played"; rollouts from the true state). It plays
`bench.run`'s games of `--a <search> --b random`, so its games pair with Hard's game for game (`paired.py` checks the
seeds). One ply from the true state, every enabled card and every enabled claim, 30 rollouts each, the search's own
seat Regular in the rollouts, the other seat random-legal, ties to the first action in the port's order. Two guesses
were tried:

| Variant | Its guesses | Cut's decks, run seed 1 (200 pairs) | Cut's decks, run seeds 111-130 (1,000 pairs) |
|---|---|---|---|
| A | a rollout scores 1, 0.5, 0 plus the margin / 1000; rollout k of every action shares one random stream | 0.9750 [0.9575, 0.9875], 390-10-0 | 0.9833 [0.9775, 0.9885], 1966-33-1 |
| B | 1, 0.5 or 0 only; each rollout draws from the bot's one generator in turn | 0.9700 [0.9525, 0.9850], 388-12-0 | 0.9657 [0.9577, 0.9735], 1931-68-1 |
| CATS-7 and the landing | | 0.976 (390-9-1) | 0.968 |

Variant A's held-out interval excludes 0.968, so A is not the reference. Variant B's intervals hold both recorded readings (0.976 on run seed 1, 0.968 on 111-130), so B is the reference. Its runs: run seed 1 and 111-130 on the cut's decks at `3656b8fba` on the suite box (`<scratch>/box/ceilB_base/`); on the retuned decks, run seed 1 here and 111-130 here in three runs of six or seven seeds (`<scratch>/step6/ceilB_head_*`), since the box was then in its 900 MHz state with every core busy.

**The Cats reading of 3a on the retuned decks** (`paired.py`: pairs matched by run seed, pairing and index, every
game seed equal to Hard's; a paired bootstrap of 10,000 resamples of the 1,200 pairs):

```
1200 pairs, run seeds [1, 111, 112, ..., 130]
  Hard against random-legal: 0.9571 (0.949, 0.965)
  the hidden-card search:    0.9708 (0.964, 0.9771)
  search minus Hard:         +0.0138 (0.0044, 0.0229)
```

Hard's share is at least 0.95 and it is 0.0138 behind the search, so criterion 3a is met under §1.10 and §5's Cats
reading, read as the landing read CATS-7's (the share and the gap's point estimate; the gap's interval reaches
0.0229, as CATS-7's reached 0.0231). By run seed: the search scores 0.975 on seed 1, Hard 0.960.

### Criterion 5

`tests/test_cats_served_bot.py::test_hard_decides_within_50_ms_at_p95_on_the_reference_machine`: 12 seeded matches,
Hard against a person who plays as Regular does (so Hard's reading of the person lets it search, the slow case),
through `create_match`, `start_game` and `handle_action`; each Hard `decide` in its own `tests.time_bounds.Meter` part,
with the server's ceiling off (it would cut a decision short on a loaded machine; this reads Hard's whole work).
At `eddc3ccc7` (proof 1): 161 decisions, p50 14.36 ms, p95 31.10 ms on the reference machine, load average 31.4 before and after; and p50 14.31 ms, p95 33.07 ms, load 18.4. At `9132b8ae0`: p50 14.88 ms, p95 31.39 ms (load 15.0), and p50 14.80 ms, p95 31.29 ms (load 9.0). At `3656b8fba`, on the cut's decks: 152 decisions, p50 15.49 ms, p95 32.58 ms, load 10.8. Step 3b did not run: the p95 is under 50 ms.

### The recording and the corpus

- Recording (`<scratch>/cats.base.json` against `cats.head.json`, `<scratch>/probes/recdiff.py`): 28 snapshots at the
  cut, 26 at the head. The first difference is snapshot 0, `.state.cats.current_trick.pounce_card.id`: `s1c04`
  (Empress Pomf, legacy Medium's round-1 Pounce) at the cut, `s1c11` (Toby the Tubster, Regular's) at the head. The
  person's dealt hand is the same in both, so the cause is the bot's first move; the game goes on from it. No key or
  value type of the payload changed: every key path the head's snapshots hold that the cut's never reached is a field
  the payload already sends (a Trinket's `attaches` on a Pounce card, Trinkets attached to Attention, a non-null
  `last_trick.tie` and `forced`), and no path of the cut's is missing. `test_client_state_matches_recording[cats]`
  changes on purpose; no recording is committed.
- Corpus: walks of seeds 0 to 15 at `49fc4172d` (`<scratch>/walk.head/`). Seed 0 (Couch Empire against Naptime
  Tyrants): 14 states at the cut, 13 at the head; the first difference is state 0's bot Pounce, Maximum Carnage
  (`s1c19`, legacy Medium) against Cinnamon Bun (`s1c09`, Regular), with the person's hand the same, so the cause is
  the bot; the person won at the cut and loses at the head. Seed 3 (Shadow Cats against Greg's Diary): 14 states, then
  12; state 0 differs in the bot's Pounce (Maximum Carnage `s1c17`, then Lord Tufts `s1c04`) and in the person's hand,
  where the retune's Sergeant Snuggles stands at the index Lord Tufts held, so the causes are the dealt deck and the
  bot. The scripted person now loses 15 of 16 walks
  (the walk plays at Medium, now Regular). Seeds 0 and 3, today's `CORPUS_SEEDS`, lack two frames: `forced_snack` and
  `person_won`. The fewest seeds that hold all seven frames are two: **(2, 8)**, (2, 10) or (2, 12); seed 2 is the only
  walk the person wins. For the integration: `CORPUS_SEEDS = (2, 8)` and the corpus vitest's seed list the same, then
  `python3 -m tests.play.walk cats --seed 2 --seed 8 --write`. The corpus ids change on purpose; no corpus is committed.

### The commands (step 8)

Each command's discovery now starts with the registry; any other game keeps the legacy layout, so a later swap unit
deletes its legacy files without editing these commands.

- `build-decks.md`, pre-flight step 0: "If `src/ai/<game>/registry.py` exists, its registry holds the game's bots and
  decks: the served decks are the table its `pairings()` reads (`registry.deck_list(<deck>)` lists a deck's card
  names), and the evaluator is the ladder, `scripts/ladder.py`, with the registry's strongest bot on both seats
  (`hard`, else `regular`). Skip step 3 …" Its step 2: on a scratch branch, add the candidates to the served deck table,
  run `ladder.py run --game <game> --a hard --b hard --pairs 200 --run-seed <s>`, and read `set_summary`, `matchup` and
  `fire.hard.never_played`; never commit the scratch branch.
- `ng-plus.md`: the sanity check accepts a game by `src/ai/<game>/registry.py` and `src/cards/<game>/` ("its bots, decks
  and harness are the registry's (`BOTS`, `pairings()`, `play`), driven through `scripts/ladder.py`"); P1's fire census
  is the ladder run's `fire.hard.never_played` and a winning deck goes into the served table; P1.5 and P2 are skipped
  with one line: "`<game>`'s bot is tuned in src/ai/<game>/ and measured with scripts/ladder.py".
- `ultra-loop.md` and `brainstorm-variants.md`, pre-flight step 0: "If `src/ai/<game>/registry.py` exists, stop with one
  line: "`<game>`'s bot is tuned in `src/ai/<game>/` and measured with `scripts/ladder.py`; this loop tunes bias
  presets, which it does not have.""
- `new-game.md`: the path list names `src/ai/<engine>/port.py`, `bot.py`, `registry.py` ("the bot on `src/ai/core`, with
  `src/ai/cats/` as the template"); Agent 4 builds a `GamePort`, a Regular `Bot(seat, difficulty, rng)` and a registry
  that `scripts/ladder.py run --game <engine> --a regular --b random` plays, each modeled on its `src/ai/cats/` file;
  Stage 10b asks for `frontend/src/draft/<engine>.ts` (a `DraftGame` whose `rack` is a `RackCopy`: `subtitle`, `stat`,
  `pickerStats`, registered in `DRAFT_GAMES`) and gives `engineMeta.ts`'s `META` only `ix`, `completeness` and
  `leadEngine`; the reconciliation agent, the final report's bot line and its lab-registration line follow.

## Proofs

1. **The tests, twice.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rA -s tests/ai/cats tests/test_cats_*.py tests/cards/cats tests/ai/core` at `eddc3ccc7`: `664 passed in 145.25s`, then `664 passed in 148.41s` (load 18-31); the two runs' sorted per-id outcomes are identical (`cmp`, 664 ids; `<scratch>/proof/tests.{3,4}.out`). At `9132b8ae0`: `664 passed in 110.06s` and `664 passed in 96.53s`, also identical. `tests/cards/cats/test_cats_cards_wiki.py` (CATS-9) is among them and passes. Passed: yes.
2. **Each regression test bites** (`<scratch>/proof/bite.cut.out`, `bite.head.out`). At `9132b8ae0`, `git diff b536b3938..HEAD -- <the 12 source files> | git apply -R` (the cut's `modes/cats.py`, `src/ai/cats/{bot,hard,plans,port,registry}.py`, `cats_adapter.py`, `cats_core.py`, `src/engine/__init__.py` and the three card files), then:

   ```
   $ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider "tests/test_cats_core.py::test_importing_the_core_and_playing_a_game_loads_no_other_module_of_src" "tests/test_cats_served_bot.py::test_a_served_hard_seat_pounces_the_same_card_whatever_the_persons_hidden_hand_holds" --tb=line
   tests/test_cats_core.py:916: assert "['src', 'src...e.warp'] True" == "['src', 'src...s_core'] True"
   tests/test_cats_served_bot.py:91: AssertionError: ['Whispertoes', 'Gary Junior']
   2 failed in 1.05s
   ```

   then `git checkout --` of those files and `rm src/ai/cats_adapter.py` (`git status --short` shows only this untracked report), and the same command: `2 passed in 1.10s`. `eddc3ccc7` changes two other test files only. At the cut the package loads 47 modules of `src`, and the legacy Hard Pounces Whispertoes against one twin and Gary Junior against the other. Passed: yes.
3. **The fork.** The live-session test passes in both runs of proof 1; its reading is under "The live-session fork test". Passed: yes.
4. **Criterion 5.** Under "Criterion 5": p50 14.36 ms, p95 31.10 ms over 161 decisions on the reference machine, load 31.4. Passed: yes.
5. **The balance.** Step 5's table: every deck 0.449-0.575 on run seeds 2-6, no card never played. Passed: yes.
6. **The bar.** Step 6's table and `ladder.py bar` (exit 0). Criteria 1, 2, 3a (both readings), 4 and 5 are met on the retuned decks; 3b reads 0.559 [0.530, 0.588] and stays open as §4.13 decided. Passed: yes.
7. **The deletion.** `git grep -n -e "ai/cats_adapter" -e "ai\.cats_adapter" -e CatsAIAdapter HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md` prints nothing (exit 1); at the cut it printed exactly the 23 lines the brief lists. `python3 -c "import src.ai.cats.registry, src.server.main"`: exit 0. Passed: yes.
8. **The light package.** `python3 -c "import sys, src.engine.cats_core; print(sorted(m for m in sys.modules if m.startswith('src')))"` prints `['src', 'src.engine', 'src.engine.cats_core']`. Passed: yes.
9. **The commands.** `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py tests/test_doc_paths.py`: `4 passed`. Each command's new discovery step is quoted under "The commands". Passed: yes.
10. **No choice changed by a speed change.** Step 3b did not run (criterion 5 is met), so there is no speed change. The step-0 digests were equal after steps 1 and 3 all the same (`step1/digests.out`, `step3/digests.out`).
11. **`ci_quick.sh cats`.** `scripts/ci_quick.sh --base b536b3938bb97a92b379ffd7048b9f14e968a22c cats`: `3 failed, 539 passed in 81.77s`, exit 1, no escalation. The three are the corpus tests this unit changes on purpose: `tests/play/test_walk_cats.py::test_the_committed_corpus_is_a_fresh_walk[0]`, `[3]` and `::test_the_corpus_seeds_hold_every_frame_the_vitest_reads` (see "The recording and the corpus"; the integration re-walks). Passed: no, by design; every other id passes.
12. **Lint.** `ruff check --select F --output-format concise` on each of the 26 changed or new Python files: 0 findings each (`<scratch>/proof/proofs_7_8_9_12.out`); step 0's counts were 0, but 7 in `src/engine/__init__.py`, which now has none. Passed: yes.
13. **suite_diff.** Made on the suite box by the run's `remote_suite.sh` (label `after-CATS-10`) at `eddc3ccc7`, the last code commit
(`<scratch>/after.head`), against the base files at the cut (`base6b`):

   ```
   $ python3 <run scratch>/hd/base6b/suite_diff.py <run scratch>/hd/base6b/base.xml <scratch>/after.xml --deleted tests/test_cats_legacy_bot.py tests/ai/cats/test_legacy.py --direct <run scratch>/hd/base6b/base_direct.txt <scratch>/after_direct.txt
   MISSING  tests.ai.cats.test_registry::test_a_run_against_legacy_easy_replays_whatever_the_global_random_holds (was passed)
   MISSING  tests.ai.cats.test_registry::test_one_pair_of_each_legacy_rung_against_regular_has_no_error (was passed)
   MISSING  tests.cards.cats.test_cats_cards_commanders::test_gary_the_one_eyed_tabby_plays_his_seats_sneaky_cards_at_their_printed_value (was passed)
   MISSING  tests.cards.cats.test_cats_cards_moods::test_sudden_suspicion_wins_as_counter_only_a_tie_at_0 (was passed)
   MISSING  tests.cards.cats.test_cats_cards_moods::test_the_inscrutable_stare_gives_its_seat_the_tie (was passed)
   MISSING  tests.cards.cats.test_cats_cards_moods::test_the_quiet_interrogation_wins_as_counter_only_a_tie_at_0 (was passed)
   CHANGED  tests.play.test_walk_cats::test_the_committed_corpus_is_a_fresh_walk[0]: passed -> failure
   CHANGED  tests.play.test_walk_cats::test_the_committed_corpus_is_a_fresh_walk[3]: passed -> failure
   CHANGED  tests.play.test_walk_cats::test_the_corpus_seeds_hold_every_frame_the_vitest_reads: passed -> failure
   CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
   MISSING  tests.test_cats_smoke::test_cats_ai_easy_returns_a_legal_play (was passed)
   MISSING  tests.test_cats_smoke::test_cats_ai_pile_choice_is_an_offered_pile (was passed)
   NEW      ... (27 ids, every one passed)
   20846 base ids, 20857 after, 39 differences
   ```

   pytest's last line on the box: `354 failed, 20125 passed, 223 skipped, 155 xfailed` (the base: `350 failed, 20118
   passed, 223 skipped, 155 xfailed`). The 17 direct-run files exit as at the base (`diff` prints nothing). Each
   difference:
   - 27 NEW, all passed: this unit's tests (under "Tests added").
   - 8 MISSING: the two registry tests and test_cats_smoke's two tests whose subject was the legacy bot (deleted; what
     covers each is under "Tests added, deleted and changed"), and four card tests renamed with their cards' new texts
     (the three Moods', Gary's), whose new ids are among the NEW. The two deleted files' ids are left out by
     `--deleted`.
   - 4 CHANGED on purpose: the Cats recording and the three Cats corpus tests (the bots and the decks; see "The
     recording and the corpus").
   - Reruns: those four ids, twice at the cut (the source reversed in this worktree) and twice at the head:
     `4 passed` twice, then `4 failed` twice (`<scratch>/reruns/`). None changed between runs of one commit: no flaky id.

   The first run, at `9132b8ae0` (`<scratch>/suite_run1/`, `355 failed, 20124 passed`, the box at 900 MHz for most of
   its three hours), had one more difference:
   `CHANGED tests.test_cats_draws::test_200_human_vs_bot_games_replay_identically_in_one_process: passed -> failure`,
   "4 of 200 seeds replayed differently: [73, 89, 185, 199]", all Hard games. The served Hard's wall ceiling cut
   decisions on the slow box, so those games did not replay. Here a 30 ms ceiling reproduces it ("3 of 200 seeds
   replayed differently: [89, 102, 197]"). `eddc3ccc7` turns the ceiling off in the replay tests of served games; the
   test then passes twice here at the head (`1 passed in 21.26s`, `1 passed in 21.07s`), with the 30 ms ceiling set
   too, and twice at the cut (`1 passed in 6.31s`, `5.57s`), and the second box run passes it. Passed: yes, every
   difference named.

## Tests added, deleted and changed

Added (all pass at the head):

- `tests/test_cats_core.py`: `test_forced_claim_of_a_counter_that_wins_is_the_claim_apply_makes[snack_pile0-snack]`,
  `[snack_pile1-snack]`, `[snack_pile2-attention]`,
  `test_forced_claim_of_a_counter_that_loses_is_the_win_it_would_be_with_the_pounce_on_the_table`,
  `test_forced_claim_after_a_trinket_pounce_claims_the_card_alone`,
  `test_forced_claim_at_a_pounce_counts_a_second_copy_of_the_card_and_other_names_the_other_card`,
  `test_forced_claim_of_a_card_that_is_not_a_snack_is_none_while_two_piles_have_room` (step 1);
  `test_importing_the_core_and_playing_a_game_loads_no_other_module_of_src` (step 2, regression).
- `tests/ai/cats/test_fork.py::test_a_fork_of_the_game_a_live_session_hands_its_bot_holds_nothing_of_the_session`.
- `tests/test_cats_served_bot.py` (13): `test_the_twin_positions_differ_only_in_what_the_bot_cannot_see[…]` (2),
  `test_a_served_hard_seat_pounces_the_same_card_whatever_the_persons_hidden_hand_holds` (regression),
  `test_two_matches_with_one_rng_seed_send_the_same_states[medium]`, `[hard]`,
  `test_a_seeded_hard_match_sends_the_same_states_under_two_hash_seeds`,
  `test_a_seat_keeps_one_bot_from_round_1_to_round_9`, `test_each_level_seats_its_bot[easy-regular]`, `[medium-regular]`,
  `[hard-hard]`, `[ultra-hard]`, `test_with_the_ceiling_at_0_a_hard_seat_plays_regulars_choice_to_the_games_end`,
  `test_hard_decides_within_50_ms_at_p95_on_the_reference_machine`.
- `tests/ai/cats/test_registry.py::test_a_run_replays_whatever_the_global_random_holds` (the legacy-Easy replay test,
  now Regular against random-legal).

Deleted, with what covers the subject now:

- `tests/test_cats_legacy_bot.py` (7 ids: `test_each_tier_plays_50_games_on_the_core_to_the_end_with_legal_choices[easy]`,
  `[medium]`, `[hard]`, `test_hard_estimates_the_opponents_plays_as_its_real_hand`,
  `test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces`,
  `test_medium_claims_snack_when_all_three_piles_are_offered`, `test_medium_claims_nap_when_snack_is_not_offered`): the
  legacy bot's own play. The served bots' legal play: `tests/ai/cats/test_bot.py::test_every_choice_is_legal_over_50_games_in_either_seat`
  and `test_hard.py::test_every_hard_choice_is_legal_over_20_games_in_either_seat`; the hidden hand:
  `test_cats_served_bot.py::test_a_served_hard_seat_pounces_…` and `test_hard.py::test_two_true_states_with_one_view_get_one_choice`;
  claims: `test_bot.py::test_a_first_free_claim_goes_to_snack`, `::test_nap_when_snack_is_at_4`.
- `tests/ai/cats/test_legacy.py::test_an_easy_game_replays_whatever_the_global_random_holds`: the served bots' replay
  (`test_cats_served_bot.py`'s three replay tests) and the registry's replay test.
- `tests/ai/cats/test_registry.py::test_a_run_against_legacy_easy_replays_whatever_the_global_random_holds` (renamed
  as above) and `::test_one_pair_of_each_legacy_rung_against_regular_has_no_error` (no legacy rung is left).
- `tests/test_cats_smoke.py::test_cats_ai_easy_returns_a_legal_play` and `::test_cats_ai_pile_choice_is_an_offered_pile`:
  legacy tiers' choices; covered by `test_bot.py`'s legal-choice test, which checks every claim too.

Changed in body, on purpose:

- `tests/test_cats_server_core.py`: the `recorded` fixture records taken moves through `modes.cats._take` (a served
  bot's what-ifs call `C.apply` too, so watching `C.apply` misaligned the log); the Mister Whiskers test reads the
  bot's hand from the core instead of naming legacy Medium's cards.
- `tests/test_cats_draws.py::test_200_human_vs_bot_games_replay_identically_in_one_process`: turns the server's
  ceiling off (its subject is the draws; see proof 13).
- `tests/test_cats_softlock.py`, `tests/test_cats_bot_game.py`: read `session._cats_bots`; the Ultra regression's
  docstring no longer names the deleted class.
- `tests/test_cats_smoke.py::test_cats_smoke_full_game`, `tests/test_cats_decks.py::test_deck_plays_complete_game[*]`,
  `tests/test_cats_first_set.py::test_cats_first_set_full_game`: Regular through the port in place of legacy Medium.
- `tests/ai/cats/test_registry.py::test_the_bench_loads_the_cats_registry`: three rungs.
- `tests/cards/cats/test_cats_cards_moods.py`: `test_the_quiet_interrogation_wins_as_counter_unless_its_seat_is_behind`,
  `test_sudden_suspicion_wins_as_counter_while_its_seat_is_behind`,
  `test_the_inscrutable_stare_wins_as_counter_with_the_smaller_hand` replace the three "only a tie at 0" tests (new
  `text_sha`, `covers`); `test_cats_cards_commanders.py::test_gary_the_one_eyed_tabby_looks_at_the_other_hand_before_a_round_when_behind`
  replaces his printed-Value test.
- `tests/ai/cats/test_bot.py`: four positions named a card the retune moved out of their deck (Lord Tufts from Shadow
  Cats, Marshmallow twice from Naptime Tyrants, Mittens from Couch Empire) and take another card of the same role
  (One-Tooth Eduardo, Pillow Princess, Duchess Velvet); every expectation is as it was.
- `tests/ai/cats/test_port.py::test_decide_trick_names_every_trick_as_apply_resolves_it`: no served Mood tests highest
  Value first now, so `highest` is not among the rules 100 random games must meet.
- `tests/ai/cats/test_redeal.py::test_two_true_states_with_one_view_deal_the_same_world[*]`: it takes the first
  mid-game from game 19 on where the other hand holds a card the seat has not seen (Gary's look can show it all).
- `tests/ai/cats/test_fork.py`'s docstring: the live-session test is no longer waiting.
- `tests/test_cats_core.py::test_the_core_runs_without_the_engine_package_and_never_loads_the_interceptor_engine`:
  its comment only (the package no longer loads the engine). No test id of the file was renamed.

Outcome changed on purpose: `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`
(the bots and the decks), `tests.play.test_walk_cats::test_the_committed_corpus_is_a_fresh_walk[0]`, `[3]` and
`::test_the_corpus_seeds_hold_every_frame_the_vitest_reads` (seeds 0 and 3 lose two frames). The integration re-records
and re-walks.

## What this brief asked that I did not do

- **Proof 11 does not exit 0**: `ci_quick.sh cats` fails exactly the three Cats corpus tests this unit changes on
  purpose (the bot and the decks change every walk). The integration's re-walk makes them pass.
- **Deviations from the brief's order and machine rules, each named:**
  - step 8's commit came before steps 4-7 (it depends on none of them);
  - on the suite box, variant B's validation ran in two processes, beside this unit's suite; a box run of the head's
    search, also two processes, was stopped by its process ids after 28 minutes with no seed done (the box then held
    eight busy processes on eight threads, at 900 MHz), and the head's search ran here instead, in three runs of at
    most ten CPU-minutes;
  - the suite ran under the label `after-CATS-10`, since the box shares one `after` worktree and output folder between
    units and another unit's suite was running; its files were copied to `after.xml` and `after_direct.txt` for
    `suite_diff.py`. It ran twice: at `9132b8ae0`, which found the replay difference, and at `eddc3ccc7`, the last code
    commit.
- **The tuning used a Regular screen** (Regular on both seats) to choose which candidates to read with Hard; every kept
  number is Hard's.
- **The hidden-card search is a rebuild** (the script was lost): variant B, which holds both recorded readings on the
  cut's decks. Its unstated parts (Regular on its own seat in the rollouts, one generator, ties to the first action) are
  guesses; variant A, with a margin tie-break and shared streams, read 0.983 on seeds 111-130 and is not the reference.

## Breaks for others

- `src/ai/clankers_adapter.py:84` ("mirroring cats_adapter.player_id") and `scripts/play/clankers_tournament.py:6`
  ("Mirrors `scripts/play/cats_tournament.py`") name deleted Cats files in Clankers comments: the Clankers track.
- The wave's integration: re-record `cats`, re-walk the Cats corpus on seeds (2, 8) and set `CORPUS_SEEDS` and the
  corpus vitest's list to them (above).
- Every later swap unit: the five commands already prefer `src/ai/<game>/registry.py`; deleting a game's legacy
  adapter, bias presets or tournament needs no command edit. A swapped game's registry should offer `hard` (or
  `regular`) for `/build-decks`' balance mode.
- The next owner of `cats_core.py`: `_pile_points` still writes the scoring numbers as literals (CATS-9's note); not
  needed here.
- CATS-9's wiki reads the retuned cards at request time; its tests pass at the head (`tests/cards/cats` and
  `tests/wiki`, 203 passed at `49fc4172d`). The glossary keeps "Printed under Sneaky" though no served card prints it
  now; whether to drop it is the wiki's owner's call.
- Every game's swap unit that gives its served bot a wall ceiling: a seeded served match then replays only while no
  decision reaches the ceiling, so a test that asserts a served game replays turns the ceiling off (here
  `tests/test_cats_draws.py` failed on the suite box at 900 MHz until it did).
- No core change was needed from `src/ai/core`.
