# ENG-RNG: The shared engine's shuffles draw from the game's own RNG

Wave 3. Depends on no wave-3 unit. Runs beside FE-4 (disjoint files) and beside CORE-3, whose `src/ai/core/fork.py` this unit only imports. Later units that need it: MTG-9 (W5, the MTG port, its replay test and its redeal test), every ladder run on a game built on the shared `Game` (the pairing of PLAN §1.10 needs identical shuffles), and HS-6 (W4), which moves the last Hearthstone draw from the global `random`. Plan: `docs/draft-door/PLAN.md` §4.6, row ENG-RNG. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for a good bot per game, and the plan judges a bot by paired games: each seed is played twice with the seats swapped and identical shuffles (PLAN §1.10). On the shared engine that cannot happen today. Every library shuffle in `Game` and in the shared engine files draws from Python's global `random`, which the legacy bots draw from too (`ai-core.md` §6). So a bot's choice moves every later shuffle, `state.rng_seed` does not fix a Magic deal, and a fork that the planner re-deals (`fork.redeal_pools` reseeds `state._rng`, `src/ai/core/fork.py:126`) still shuffles from the process-wide stream when a card searches its library. This unit moves those shuffles onto the game's own RNG, `turn_state._get_rng(state)`, which the Hearthstone engine and cards (HS-3) and the Pokémon engine (PKM-2) already use. It also deletes one dead method and corrects one stale comment in `game.py`.

What a player or a caller sees when it is done:

- **A player sees nothing different.** Each shuffle is still a uniform shuffle, and the server sets no seed, so every deal stays random.
- **A caller that sets `state.rng_seed` gets one deal per seed.** A seeded Magic game (or any mode that deals through `Game.shuffle_library`) shuffles, mulligans, searches, fetches with a Lander, bottoms Discover's misses and shuffles a "put it into its owner's library" creature the same way in every process, whatever the global `random` holds and whatever `PYTHONHASHSEED` is.
- **A fork re-dealt by `redeal_pools` shuffles from its own RNG.** Two forks re-dealt with the same seed shuffle the same; the true game's next shuffle is untouched.
- **A caller that seeds only the global `random` still gets a reproducible game.** An unseeded state's RNG is seeded once from the global stream the first time the state needs it (step 1). The tournament scripts and tests that call `random.seed(...)` and never set `rng_seed` keep working unedited.
- **Less code.** `Game.empty_mana_pools` (no caller since MTG-8) is deleted, and the comment at `game.py:326-329` says what is true since ENG-ZONE.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.3 (the `redeal` bullet: a redeal reseeds `state._rng`), §1.10 (paired seeds and the harness's first tests), §2.1 (the proof rule; "identical" means id-free), §2.3 row "Game RNG on the state", §4.2 ("Machine", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"), §4.3 rows for `game.py`, `turn.py`/`turn_state.py`, `library_search`/`lander`/`replacements`, `pipeline/**`, `mode_adapter.py`, `src/ai/core/*` and `types.py`, §4.6 row ENG-RNG, §4.9 items 63 and 64 (and 28 and 109 for what is not yours), §5 row "Whether id values or string hashing change play", §7 "Pairing breaks until a game's RNG moves".
- `docs/draft-door/ai-core.md` §6 (lines 157-162), §7.4 (lines 196-200), §8 units 7 and 8 (lines 249-250).
- `docs/draft-door/tests.md` lines 165-168 (a runner seeds the global `random`, `state.rng_seed` and any `random.Random`).
- Wave-2 reports:
  - `wave-2/reports/HS-3.md`, "What changed for a player or a caller" and its replay test (`tests/test_hearthstone_rng.py`, the model for this unit's tests); line 175 (tests that passed only because an unseeded state drew from OS entropy).
  - `wave-2/reports/PKM-2.md`, "What changed, for whom" (callers that seeded only the global `random` had to be edited to set `rng_seed`).
  - `wave-2/reports/SCP-3.md` lines 9, 186-200 (`scp.game_rng`, which follows the global stream when no seed is set, for the same reason as step 1 below).
  - `wave-2/reports/ENG-ZONE.md` line 237 (the stale comment) and `wave-2/reports/MTG-8.md` line 70 (`empty_mana_pools`).
  - `wave-2/reports/INTEGRATION.md`, the "ENG-RNG" intake (lines 232-237) and the closing's "Final numbers".
  - `wave-1/reports/CORE-1.md` lines 9-11 and 49 (`fork_for_seat` re-deals `state._rng`).
- The code at `2851400b8`:
  - `src/engine/turn_state.py:1-30` (module docstring) and `:121-160` (`_get_rng`, `flip_coin`, `emit_coin_flip`).
  - `src/engine/game.py:290-341` (`create_object` and the comment), `:930-1000` (the mulligan and `_shuffle_hand_into_library`), `:1336-1342` (`shuffle_library`), `:1367-1369` (`empty_mana_pools`).
  - `src/engine/library_search.py:155-170`, `:460-485`, `:600-610`; `src/engine/lander.py:300-366`; `src/engine/replacements.py:500-570`; `src/engine/pipeline/handlers/library.py:337-355` and the three callers of `_bottom_others_in_random_order` (`:442`, `:461`, `:502`).
  - `src/server/session.py:356-365` (`add_cards_to_deck`: a foil roll from `_get_rng`, then `game.shuffle_library`; the Magic, Hearthstone, Pokémon, Minecraft and Finance match routes deal through it, and Depths reaches `shuffle_library` through `setup_depths_player`).
  - `src/engine/scp.py:299-313` (`game_rng`), `src/ai/core/fork.py:97-126` (`redeal_pools`) and `:209-226` (`state_digest`).
  - `tests/test_hearthstone_rng.py` (the two-process replay pattern), `tests/ai/core/conftest.py:76-103` (an MTG game driven by handlers, with no server), `src/engine/priority.py:288-300` (an AI seat's pending choice is answered by a fixed first-option rule).

## Files you own

- `src/engine/turn_state.py`: `_get_rng`, its docstring, `flip_coin`'s docstring and the module docstring's line about the coin flip.
- `src/engine/game.py`: `_shuffle_hand_into_library` (`:979-999`), `shuffle_library` (`:1336-1342`), `empty_mana_pools` (`:1367-1369`, deleted) and the comment at `:326-329`. Nothing else in the file: the mulligan loop (`:930-977`) and `_put_cards_on_bottom` (`:1001` on) are MTG-9's (W5); the call of `mode_adapter.shuffle_turn_order` at `:914` stays (HS-6, W4).
- `src/engine/library_search.py`: `_shuffle_library` (`:605-609`) and the module's `import random` (`:35`).
- `src/engine/lander.py`: the shuffle at `:361-363` and `import random` (`:46`).
- `src/engine/replacements.py`: the shuffle at `:561-564`.
- `src/engine/pipeline/handlers/library.py`: `_bottom_others_in_random_order` (`:337-355`).
- `src/engine/turn.py`: in the plan's row, but it has no call of the global `random` at `2851400b8` (`git grep -n -w random 2851400b8 -- src/engine/turn.py` prints nothing). No step here edits it.
- New: `tests/test_engine_rng.py`. By `tests/conftest.py`'s rules it falls to the catch-all and is an `mtg` test. That is what this file should be: `lander.py`, `library_search.py` and `replacements.py` are not in `ci_quick.sh`'s shared list (`scripts/ci_quick.sh:69-85`), so a change to one of them runs `ci_quick.sh mtg`, and this test with it.

## Do not touch

- `src/engine/mode_adapter.py`: MC-3 owns it this wave. Its one global call, `HearthstoneModeAdapter.shuffle_turn_order` (`:508-512`), moves in HS-6 (W4).
- The per-game engine files with their own global `random` use, each moved by its game's unit: `src/engine/cats.py` (`:282-284`, `:411-413`, `:833-835`; CATS-4 and CATS-5), `clankers.py` (`:296-298`) and `clankers_turn.py` (`:505-518`; CLK-3, CLK-7), `depths_turn.py` (`:248`, `:252-254`; DEP-8), `finance_turn.py` (`:1488`; FIN-4 deletes it this wave, with the person's discard choice), `scp.py` (`game_rng`, `:299-313`; the SCP track), `yugioh_turn.py` (`:87`, `:94`; YGO-7). List them in your report as what stays on the global `random`.
- Card files. Five card paths still call the global `random`, and no card in `src/decks/served.py`'s 8 decks reaches one at `2851400b8` (checked while writing this brief): `interceptor_helpers.py:4391` (`make_top_n_land_pick`: ten custom sets and Final Fantasy's Ignis Scientia) and `:4846` (`reveal_top_n_with_distinct_filter`: Duskmourn's Rip, Spawn Hunter), `avatar_tla.py:5235-5236` (Seismic Sense), `outlaws_thunder_junction.py:4492-4493` (Pillage the Bog), `final_fantasy.py:4473`, `:4503` (Sin, Spira's Punishment). `src/cards/finance/fina/quant.py:1036-1041` falls back to the module when no seed is set. List them; do not edit them. Decided by the wave-3 checker (2026-12-13): they are placed in PLAN §4.9 as not served; the MTG track moves a card's draw onto `_get_rng` when a served deck takes that card, and the Finance track moves `quant.py`'s fallback with its RNG on the state (FIN-7).
- `src/ai/**` (every bot keeps its own draws until its unit), `src/ai/core/fork.py` (CORE-3 this wave; import `state_digest` from it, nothing else), `src/server/**` (MTG-5 owns `session.py`), `scripts/**` (step 1 keeps them reproducible without an edit).
- `src/engine/types.py` (no unit edits it): the comment above `rng_seed` (`:1638-1641`) still says the seed is "used by tests" for coin flips. List it; it joins PLAN §7's `types.py` list (decided by the wave-3 checker, 2026-12-13).
- Tests in files you do not own. `tests/test_hearthstone_rng.py::_play_case`'s docstring says the library shuffles "still draw from the global `random`"; after this unit only the first-player shuffle does. `tests/test_pokemon_rng.py:4` says the state's RNG is "unseeded when that is `None`"; after step 1 it follows the global stream. Report both, with the sentence each should now say: the wave's integration edits the two docstrings on the merged head, as it applies the expectations units name (PLAN §4.2; decided by the wave-3 checker, 2026-12-13).
- `tests/fixtures/**`: never commit a recording ("Recordings" below).

## Change

Do the steps in this order. Commit each green step with the tests that prove it.

### Step 0. Reproduce at the base

Before any edit, keep each output in your scratch folder:

1. `git grep -n -w random HEAD -- src/engine/game.py src/engine/turn_state.py src/engine/turn.py src/engine/library_search.py src/engine/lander.py src/engine/replacements.py src/engine/pipeline/handlers/library.py`: the calls this unit moves are `game.py:999`, `:1342`, `library_search.py:609`, `lander.py:363`, `replacements.py:564` and `handlers/library.py:346`; `turn_state.py:130` builds an unseeded `random.Random()`.
2. A scratch probe: an MTG `Game()` with two players and a served deck each, `state.rng_seed = 7` set before any card enters a library, then `shuffle_library` for both seats. Run it twice with `random.seed(1)` and `random.seed(2)` before the shuffles: the two libraries' card names differ, so the seed does not fix the deal.
3. `git grep -n -P "(\.|def )empty_mana_pools\b" HEAD -- src tests scripts .claude`: only the definition, `game.py:1367`. (`TurnManager._empty_mana_pools` in `turn.py` is a different method.)
4. `ruff check --select F --output-format concise` on each file you will edit, and keep the counts. At `2851400b8`: `game.py` 33, every other file 0.

### Step 1. An unseeded state's RNG follows the global stream

Today `_get_rng` (`turn_state.py:125-132`) builds `random.Random(seed)` when `state.rng_seed` is set, and otherwise `random.Random()`, which is seeded from OS entropy.

1. When `rng_seed` is `None`, build `random.Random(random.getrandbits(64))`: one draw from the global stream, the first time the state needs its RNG, stored on `state._rng` as today. A seeded state is unchanged.
2. Why this, decided here and confirmed by the wave-3 checker (2026-12-13; no server path seeds the global `random`: `src/ai/scp/registry.py:60` is the ladder's `build_match`, and `src/ai/benchmark.py:34` a benchmark): after step 2, every library shuffle reads the state's RNG. Thirteen scripts call `Game.shuffle_library`, and ten of them never set `rng_seed` (`finance_tournament.py`, `finance_wet_test.py`, `mc_wet_test.py`, `minecraft_capability_test.py`, `mtg_codex_match.py` and the five under `scripts/stress/`); many tests do the same and seed only the global `random`. With OS entropy their deals would stop following their seed, and a test whose result depends on its deal would pass or fail at random. suite_diff's rerun rule lists such a test as flaky and does not count it, so the change would be hidden. HS-3 and PKM-2 met this and edited each caller to set `rng_seed` (`variant_tournament.py:257` and `:447` set it to `random.getrandbits(64)`); this unit owns none of those callers, and doing it once in `_get_rng` covers them all. SCP's `game_rng` follows the global stream for the same reason but returns the `random` module itself, which a fork cannot carry; this keeps the stream on the state.
3. What else it changes: Hearthstone, Pokémon and every other `_get_rng` caller with no seed now derive their stream from the global `random` at first use. A player sees no difference: no server path seeds the global `random` (`git grep -n "random.seed(" -- src` finds only `src/ai/benchmark.py:34` and `src/ai/scp/registry.py:60`), so its stream is seeded from the OS at process start.
4. What stays as today: a seed set after the state's first draw is ignored, because the RNG is already built. Every test you write sets `rng_seed` before the first card enters a library.
5. Rewrite the docstrings that describe the old fallback: `_get_rng` (`:126`), `flip_coin` (`:137-141`) and the module docstring (`:21-22`).

Regression test (in `tests/test_engine_rng.py`): `random.seed(s)`, a new state with no `rng_seed`, then 10 draws from `_get_rng(state)`; again with `random.seed(s)`: the same 10. Draws from the global `random` after the state's RNG exists do not change the state's next draws. At the base the first part fails (two OS-seeded streams).

### Step 2. The six shuffles go through `_get_rng(state)`

Replace each call of the global `random` with the state's RNG, and delete each `import random` that has no other use:

| Site | Today | After |
|---|---|---|
| `Game._shuffle_hand_into_library`, `game.py:979-999` (the mulligan) | `import random` (`:981`), `random.shuffle(library.objects)` (`:999`) | `_get_rng(self.state).shuffle(library.objects)` |
| `Game.shuffle_library`, `game.py:1336-1342` (every server deal through `session.add_cards_to_deck`, the Depths setup, many scripts) | `:1338`, `:1342` | the same |
| `library_search._shuffle_library`, `:605-609` (a search's "then shuffle", from `:167` and `:472`; also called by `foundations.py:5201`, `:5206` and `spider_man.py:853`, `:858`, which need no change) | `:35`, `:609` | `_get_rng(state).shuffle(library.objects)` |
| `lander._resolve_lander_search`, `:361-363` | `:46`, `:363` | the same |
| `make_skip_to_graveyard_replacer`'s `transform`, `replacements.py:561-564` (Progenitus and Darksteel Colossus) | `import random`, `random.shuffle(...)` | `_get_rng(state).shuffle(state.zones[library_key].objects)` |
| `_bottom_others_in_random_order`, `pipeline/handlers/library.py:337-355` (Discover's misses) | `import random as _rnd`, `_rnd.shuffle(others)` (`:345-346`) | `_get_rng(state).shuffle(others)` |

`random.Random.shuffle` is the module's own algorithm, so each shuffle stays uniform and draws the same count of values, now from the state's stream. `turn_state.py` imports only `types.py`, so importing `_get_rng` from it at module level in `game.py`, `library_search.py`, `lander.py`, `replacements.py` and the handler makes no cycle; check with `python3 -c "import src.server.main"`.

Regression tests (in `tests/test_engine_rng.py`), one per site, each in the form of HS-3's `test_a_card_draws_from_the_state_rng_when_it_fires`: for 20 values of `a`, build the position, set the state's RNG from `a` (set `rng_seed = a` before the first draw, or replace `state._rng` as `redeal_pools` does), seed the global `random` with `1000 + a` in one run and `5000 + a` in the other, apply the site, and read the card names in the library in order. The two runs give the same order for every `a`, and the 20 values give at least two different orders. At the base each fails: the order follows the global seed. Drive each site through its real entry point:

- `Game.shuffle_library` and `Game._shuffle_hand_into_library` on a `Game()` with a served deck.
- A library search with `shuffle_after` (through `library_search_with_callback`, `:372`, or the `SEARCH_LIBRARY` event the handler at `:207` answers), not only `_shuffle_library` itself.
- A `LANDER_SEARCH_LAND` event for a seat with basic lands in its library (`lander.make_lander_search_event`, `:268`, resolved by `_resolve_lander_search`).
- An `OBJECT_DESTROYED` of a creature that carries `make_skip_to_graveyard_replacer(obj)` (redirect to library, `shuffle_after=True`): it lands in the library and the library is shuffled.
- A `DISCOVER` event whose top cards hold at least three misses before the hit, so the misses' bottom order is a shuffle.

Two more tests in the same file:

- **No shared engine file calls the global `random`.** An AST check over the seven files above: every attribute read on the `random` module (or a name it is imported as) is `random.Random`, except the one `random.getrandbits` in `turn_state._get_rng`; no `from random import`. Model: `test_no_hearthstone_module_imports_random` in `tests/test_hearthstone_rng.py`. At the base it fails on the six sites.
- **A re-dealt fork shuffles from its own RNG.** Fork a seeded MTG game (`src.ai.core.fork.fork`), re-deal it with `redeal_pools(fork, seat, random.Random(r), pools)` (CORE-1's `pools_for` in `tests/ai/core/conftest.py:22-25` is the pool shape), then `shuffle_library` the opponent's library in the fork. Two forks re-dealt with the same `r` give the same order under different global seeds; different `r` give different orders over 20 values; the true game's library is unchanged. At the base the fork's shuffle follows the global seed.

### Step 3. The plan's proof: a seeded game replays in another process

PLAN §4.6: "same seed, same id-free event digest across two processes with the global `random` perturbed between them". Write it in `tests/test_engine_rng.py`, in the form of `tests/test_hearthstone_rng.py::test_seeded_games_replay_identically_in_two_processes` (the module runs itself as a subprocess and writes digests to a file):

1. **Cases.** 8 MTG games: served deck `i` against served deck `(i + 3) % 8` (`src/decks/served.py`'s `ALL_DECKS`, in its order), `state.rng_seed = seed_for(0, "eng-rng", i)` (`src/ai/core/seeds.py`) set before any card enters a library, decks loaded as `tests/ai/core/conftest.py:77-90` loads them, both libraries shuffled with `shuffle_library`.
2. **Players.** Both seats are AI seats (`set_ai_player`) driven by a random-legal policy with its own `random.Random` (`bot_rng(seed_for(0, "eng-rng-bot", i))`, one per seat): the action handler picks uniformly from the `legal` list it is given, the attack handler declares a uniform random subset of the legal attackers, the block handler declares none, the mulligan handler keeps. Pending choices of AI seats are answered by the engine's fixed first-option rule (`priority.py:294-300`). Do not use `AIEngine`: it draws from the global `random` at every decision (`src/ai/engine.py:132`, `:198-202`, `:262`, `:1230`).
3. **Digest.** After each of 10 turns (`await game.turn_manager.run_turn()`, as the conftest does), `state_digest(game)` from `src.ai.core.fork` and the event types appended to `state.event_log` since the last turn. Stop early at game over. CORE-3 adds an optional `facts` argument to `state_digest` this wave and keeps the one-argument call equal to today's (`wave-3/CORE-3.md`, "`state_digest(game, facts=None)`"); call it with the game alone.
4. **Runs.** Three subprocesses: A with `PYTHONHASHSEED=1` and the global `random` seeded `1001` before the game is built; B with `PYTHONHASHSEED=2` and `2002`; C as A with every `rng_seed` plus 10,000. A equals B in every case; C differs from A in at least one. At the base A and B differ at the first turn (the deal follows the global seed) and C equals A, so the test fails both ways.
5. **Cost.** Keep each subprocess under 60 s on this machine (fewer turns, not fewer cases, if it is slower). Record the time in your report.
6. **If A and B differ at your head**, find the first differing turn. Run A and B again with `uuid.uuid4` seeded alike in both (the recorder's `seed_ids`, `tests/server/snapshot_recorder.py:83-92`) and the same `PYTHONHASHSEED`, the global `random` still perturbed. If they then agree, the engine orders something by object id or by string hash: name the file and line. If it is a file you own, fix it with a stable order and a regression test. If not, report it for MTG-9 (whose replay test meets it next), switch this test to that second form, and say so in the test's docstring. If they still differ, a global `random` call remains on the path: find it.

### Step 4. The two `game.py` leftovers

1. Delete `Game.empty_mana_pools` (`:1367-1369`). The turn manager empties pools itself at every step and phase end (`turn.py:695`, `:704`, `:710-719`, MTG-8). Grep first (rule under "Rules"); the only hit is the definition.
2. Rewrite the comment at `:326-329`. Today it says hidden-zone query effects apply. Since ENG-ZONE, registration happens at creation in every zone and the gate is at read (`queries.interceptor_is_live`, `src/engine/queries.py:22-47`): an interceptor with no duration or `while_on_battlefield` acts while its card is on the battlefield, and also on reads about that card itself; one with any other duration acts wherever its card is. Say that, in two or three lines, and name `interceptor_is_live`.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Found by | Step |
|---|---|---|
| §4.9 #63: `Game.empty_mana_pools` has no caller | MTG-8 | 4.1 |
| §4.9 #64: the comment at `game.py:326-329` is stale | ENG-ZONE | 4.2 |
| INTEGRATION's "ENG-RNG" intake: the library shuffles still use the global `random` in a Hearthstone game (`game.py`) | HS-3 | 2 (the first-player shuffle in `mode_adapter.py` stays, HS-6) |
| INTEGRATION's "ENG-RNG" intake: `FinanceAIAdapter.rng` is seeded from the OS (`finance_adapter.py:935`) | FIN-3 | not yours: FIN-7 (§4.9 #109) |

## Proofs

Run from your worktree root with `PYTHONPATH=.`. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head.** Steps 1 and 2's tests and step 3's replay test. Use PLAN §4.2's form: `git diff <base>..HEAD -- src/engine/turn_state.py src/engine/game.py src/engine/library_search.py src/engine/lander.py src/engine/replacements.py src/engine/pipeline/handlers/library.py | git apply -R`, run `python3 -m pytest -q -p no:cacheprovider tests/test_engine_rng.py`, then `git checkout --` those files. Paste both runs, with each test's outcome.
2. **The neighbours still pass.** `python3 -m pytest -q -p no:cacheprovider tests/test_engine_rng.py tests/test_hearthstone_rng.py tests/test_pokemon_rng.py tests/ai/core tests/test_game_mulligan_zone_updates.py tests/test_mtg_mana_pool.py tests/ai/mtg`. Every test passes, or one that fails at your head and not at the base is named under suite_diff with its cause.
3. **No global call is left in your files.** The step-0 grep at your head shows only `turn_state.py`'s `import random`, `random.Random` and `random.getrandbits`.
4. **Nothing deleted has a caller.** `git grep -n -P "(\.|def )empty_mana_pools\b" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing.
5. **Lint.** `ruff check --select F --output-format concise` on each file you edited reports no more than at step 0.
6. **The server imports.** `python3 -c "import src.server.main"` exits 0.
7. **The recordings**, as under "Recordings" below.
8. **suite_diff** (PLAN §2.1). Once, at your head: run the full suite into `after.xml` and the direct-run files into `after_direct.txt`, outside the repository, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt gives the wave base's two files. Each difference must be one of these:
   - your new ids, all passed;
   - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` for each mode whose deal goes through a site of step 2, and `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`, failed on purpose ("Recordings");
   - a test whose result depended on a deal that a seeded global stream used to fix. Name it with the step that changed it (rerun it with that step's source files reversed), the file's owner, and the expectation it should now hold, for the wave's integration (PLAN §4.2, "Tests a deliberate change flips"). Do not edit it.

   Rerun each differing id twice at the base and twice at your head. One that changes between runs of one commit is flaky. Then find out whether this unit made it flaky (a deal that no longer follows any seed): if so, it is a defect of this unit, not a flaky test.

## What must not change

- How any shuffle is distributed: still uniform, one shuffle per call, at the same moments.
- A seeded state's RNG: `random.Random(rng_seed)`, built once and kept on `state._rng`. `fork.redeal_pools` still replaces it.
- The mulligan rules, `_put_cards_on_bottom` and the turn order: MTG-9 and HS-6 own them.
- Every per-game engine, every card file, every bot, the server and the scripts.
- A deliberate change to how a game plays changes its recording: record to scratch, name each difference, list the recording test as changed on purpose, never commit a fixture (PLAN §4.2).

## Recordings

The deal is part of play, so this unit changes the recordings of the modes that deal through `Game.shuffle_library`. The recorder sets `state.rng_seed` before any deck is shuffled (`tests/server/snapshot_recorder.py:178-192`), so the new deal is still fixed by its seed.

1. Record every mode and the Depths log at your head into your scratch folder: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.json` for the ten modes, and `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/depths_log.json`. Compare each with its fixture, every snapshot and every path, not only the first difference.
2. Expected, as a guess to check: Magic, Hearthstone, Pokémon, Minecraft and Finance differ from their first snapshot, because `session.add_cards_to_deck` deals them through `Game.shuffle_library` (`match.py:408-410` and `:600-612` Hearthstone, `:431-437` Minecraft, `:531-537` Pokémon, `:635-641` Finance, `:793-799` Magic). Depths differs too: `setup_depths_player` (`match.py:774`, `depths.py:997-998`) shuffles through `Game.shuffle_library`, then `depths_turn.py:248` shuffles again from the global `random`, whose position and input order have both changed. Where Pokémon shuffles again from the state RNG, the stream's position has changed, so its deal still differs. Hearthstone's first player may change: the global stream that reaches `shuffle_turn_order` is no longer advanced by the library shuffles. Yu-Gi-Oh!, Cats, Clankers and SCP deal in their own setup (`match.py:439-513`, `:643-743`) without `Game.shuffle_library` and should not change. The Depths log changes from its first turn.
3. Check the cause, as wave 2's closing did: in a scratch copy of your head (`git archive`, outside the repository), put back only step 2's six sites on the global `random` and record again. Every recording must then equal its fixture. If one does not, something else changed play: find it.
4. Do not commit a recording. List each changed recording test id as changed on purpose. The wave's integration re-records once on the merged head.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names (`hd-bots` at `2851400b8` when this brief was written). Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Never stop a process by pattern. `scripts/ci_quick.sh <game>` means `scripts/ci_quick.sh --base <wave base> <game>` (PLAN §4.2); `game.py`, `turn_state.py` and `pipeline/*` are shared paths, so it escalates to the full suite.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's outputs, and the base result of each regression test.
- The replay test: its cases, turns, the time of each subprocess, and whether step 3.6's second form was needed (with the file and line of any id or hash order found).
- Every test id whose outcome changed, with its cause, the step that caused it, and the expectation the integration should give it; every flaky id and why it is not this unit's.
- Each recording difference, by mode, with its cause and the check of "Recordings" item 3.
- What stays on the global `random` after this unit, in the engine and the cards, each with the unit that owns it (from "Do not touch", checked at your head).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include `types.py:1638-1641`'s comment, `tests/test_hearthstone_rng.py::_play_case`'s docstring and `tests/test_pokemon_rng.py:4`.
