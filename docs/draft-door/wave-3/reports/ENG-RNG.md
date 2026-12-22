# ENG-RNG report: the shared engine's shuffles draw from the game's own RNG

Unit ENG-RNG, wave 3. Branch `hd-w3/ENG-RNG`, base `7851c1f6f` (hd-bots, wave 2 merged; `src`, `tests` and `scripts` equal `2851400b8`, where the brief's line numbers were read).

## What changed for a player or a caller

- **A player** sees nothing different. Every shuffle is still one uniform `Random.shuffle` per call, at the same moments. The server sets no seed, so deals stay random.
- **A caller that sets `state.rng_seed`** gets one deal per seed. `Game.shuffle_library`, the mulligan's hand-back shuffle, a library search's "then shuffle", the Lander search, Progenitus's "shuffle it into its owner's library" and Discover's bottomed misses now draw from `turn_state._get_rng(state)`. On the server's real path (`create_match` → `session.add_cards_to_deck` → `Game.shuffle_library`, MTG, `rng_seed = 7`), two global seeds gave two deals at the base and one deal at the head (proof 9).
- **A fork re-dealt by `redeal_pools`** shuffles from the RNG the re-deal gave it. Two forks re-dealt with one seed shuffle the same; the true game's library and RNG are untouched.
- **A caller that seeds only the global `random`** still replays: an unseeded state's RNG is `random.Random(random.getrandbits(64))`, built the first time the state needs it. Before, it was `random.Random()` from OS entropy.
- **Less code:** `Game.empty_mana_pools` is deleted, and the comment in `Game.create_object` says what is true since ENG-ZONE.

## Commits

| Commit | Step | What |
|---|---|---|
| `e43b201b5` | 1 | `_get_rng` seeds an unseeded state from one global draw; docstrings of `_get_rng`, `flip_coin` and the module rewritten; first tests |
| `651925843` | 2 | the six shuffles go through `_get_rng(state)`; the six `import random` lines deleted; one test per site and the AST check |
| `6eb70c45b` | 2 | the re-dealt fork test |
| `63f833bde` | 3 | the two-process replay test |
| `8094eea17` | 4 | `Game.empty_mana_pools` deleted; the `create_object` comment rewritten |
| this report | — | |

## Files changed

| File | + | − |
|---|---|---|
| `src/engine/game.py` | 9 | 16 |
| `src/engine/lander.py` | 2 | 2 |
| `src/engine/library_search.py` | 2 | 2 |
| `src/engine/pipeline/handlers/library.py` | 2 | 2 |
| `src/engine/replacements.py` | 2 | 3 |
| `src/engine/turn_state.py` | 11 | 11 |
| `tests/test_engine_rng.py` (new, an `mtg` test by `tests/conftest.py`'s catch-all) | 377 | 0 |

`src/engine/turn.py` is unchanged: it has no global `random` call.

## Step 0 at the base

1. `git grep -n -w random HEAD -- <the seven files>`:
```
HEAD:src/engine/game.py:981:        import random
HEAD:src/engine/game.py:999:            random.shuffle(library.objects)
HEAD:src/engine/game.py:1338:        import random
HEAD:src/engine/game.py:1342:            random.shuffle(library.objects)
HEAD:src/engine/lander.py:46:import random
HEAD:src/engine/lander.py:363:        random.shuffle(library.objects)
HEAD:src/engine/library_search.py:35:import random
HEAD:src/engine/library_search.py:609:    random.shuffle(library.objects)
HEAD:src/engine/pipeline/handlers/library.py:345:    import random as _rnd
HEAD:src/engine/replacements.py:562:                    import random
HEAD:src/engine/replacements.py:564:                    random.shuffle(state.zones[library_key].objects)
HEAD:src/engine/turn_state.py:27:import random
HEAD:src/engine/turn_state.py:130:        rng = random.Random(seed) if seed is not None else random.Random()
```
(plus five prose lines in `handlers/library.py` that say "random order", and the `_get_rng` signature and docstring). The handler's call, `_rnd.shuffle(others)` at `:346`, does not match `-w random`.

2. The deal probe (served decks 0 and 3, `rng_seed = 7` before any card, then `shuffle_library` for both seats, under `random.seed(1)` and `random.seed(2)`):
```
base: rng_seed=7, random.seed(1): P1 top 5 ['Meticulous Archive', "Aang's Iceberg", 'No More Lies', 'Seam Rip', 'Three Steps Ahead']
base: rng_seed=7, random.seed(2): P1 top 5 ['Demolition Field', 'Island', 'Get Out', 'Seam Rip', 'Restless Anchorage']
base: P1 libraries equal: False P2 libraries equal: False
head: rng_seed=7, random.seed(1): P1 top 5 ['Seam Rip', 'Floodfarm Verge', 'Seam Rip', 'Get Out', 'Demolition Field']
head: rng_seed=7, random.seed(2): P1 top 5 ['Seam Rip', 'Floodfarm Verge', 'Seam Rip', 'Get Out', 'Demolition Field']
head: P1 libraries equal: True P2 libraries equal: True
```

3. `git grep -n -P "(\.|def )empty_mana_pools\b" HEAD -- src tests scripts .claude`: `HEAD:src/engine/game.py:1367:    def empty_mana_pools(self) -> None:` only.

4. `ruff check --select F --output-format concise`: `game.py` 33, `turn_state.py`, `library_search.py`, `lander.py`, `replacements.py` and `handlers/library.py` 0.

## Proofs

Run from the worktree root with `PYTHONPATH=.`. Every base run below reverses only the unit's source change in the worktree and restores it after (PLAN §4.2):
`git diff 7851c1f6f..HEAD -- src/engine/turn_state.py src/engine/game.py src/engine/library_search.py src/engine/lander.py src/engine/replacements.py src/engine/pipeline/handlers/library.py | git apply -R`, the run, then `git checkout --` those files; `git status --short` listed no source file after each.

### 1. The regression tests fail at the base and pass at the head

`python3 -m pytest -q -p no:cacheprovider -rA tests/test_engine_rng.py`

| Test | Step | Base | Head |
|---|---|---|---|
| `test_an_unseeded_state_follows_the_global_seed_at_first_use` | 1 | FAILED (two OS-seeded streams: `0.949… != 0.343…`) | PASSED |
| `test_a_seeded_state_ignores_the_global_seed` | 1 | PASSED (a guard: a seeded state is unchanged) | PASSED |
| `test_shuffle_library_draws_from_the_state_rng` | 2 | FAILED (order followed the global seed for all 20 values) | PASSED |
| `test_a_mulligan_shuffles_the_hand_back_with_the_state_rng` | 2 | FAILED (all 20) | PASSED |
| `test_a_library_search_shuffles_with_the_state_rng` (a `SEARCH_LIBRARY` event, answered with `submit_choice`) | 2 | FAILED (all 20) | PASSED |
| `test_a_lander_search_shuffles_with_the_state_rng` (`make_lander_search_event`) | 2 | FAILED (all 20) | PASSED |
| `test_progenitus_is_shuffled_into_its_library_with_the_state_rng` (the real Progenitus, destroyed) | 2 | FAILED (all 20) | PASSED |
| `test_discover_bottoms_its_misses_with_the_state_rng` (five basic lands over Lightning Bolt, Discover 3, "hand") | 2 | FAILED (all 20) | PASSED |
| `test_a_redealt_fork_shuffles_from_its_own_rng` | 2 | FAILED (all 20) | PASSED |
| `test_no_shared_engine_file_calls_the_global_random` | 2 | FAILED (the six sites) | PASSED |
| `test_seeded_magic_games_replay_identically_in_two_processes` | 3 | FAILED: `A and B differ in cases [0, 1, 2, 3, 4, 5, 6, 7]; C differs from A in cases []` | PASSED |

Base tail: `10 failed, 1 passed in 11.23s`. Head tail: `11 passed in 7.08s`.

### 2. The neighbours still pass

`python3 -m pytest -q -p no:cacheprovider tests/test_engine_rng.py tests/test_hearthstone_rng.py tests/test_pokemon_rng.py tests/ai/core tests/test_game_mulligan_zone_updates.py tests/test_mtg_mana_pool.py tests/ai/mtg`
```
269 passed, 2 xfailed in 129.92s (0:02:09)
```
The two xfails are `tests/ai/mtg/test_puzzles.py`'s position `mtg-seam-rip-takes-squelcher` ("needs MTG-6"), xfailed at the base too.

### 3. No global call is left in the unit's files

`git grep -n -w random HEAD -- src/engine/game.py src/engine/turn_state.py src/engine/turn.py src/engine/library_search.py src/engine/lander.py src/engine/replacements.py src/engine/pipeline/handlers/library.py`
```
HEAD:src/engine/pipeline/handlers/library.py:341:    """Bottom each card in ``others`` (random order) onto ``library``.
HEAD:src/engine/pipeline/handlers/library.py:365:    random order.
HEAD:src/engine/pipeline/handlers/library.py:373:         the other exiled cards in random order.
HEAD:src/engine/pipeline/handlers/library.py:375:         exiled cards in random order.
HEAD:src/engine/pipeline/handlers/library.py:441:        # exiled in a random order; nothing in hand or cast.
HEAD:src/engine/turn_state.py:27:import random
HEAD:src/engine/turn_state.py:125:def _get_rng(state: GameState) -> random.Random:
HEAD:src/engine/turn_state.py:128:    It is ``random.Random(state.rng_seed)`` when the seed is set. Otherwise it is
HEAD:src/engine/turn_state.py:129:    seeded by one draw from the global ``random``, so a caller that seeds only the
HEAD:src/engine/turn_state.py:136:        rng = random.Random(seed if seed is not None else random.getrandbits(64))
```
The five `handlers/library.py` lines are prose ("random order"), as at the base. The code lines are `turn_state.py`'s `import random`, `random.Random` and `random.getrandbits`. `test_no_shared_engine_file_calls_the_global_random` holds this by AST.

### 4. Nothing deleted has a caller

`git grep -n -P "(\.|def )empty_mana_pools\b" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (exit 1). The name remains only in planning docs that describe its removal (`docs/draft-door/PLAN.md`, `games/mtg.md:15`, the wave-2 MTG-8 brief and reports). `TurnManager._empty_mana_pools` in `turn.py` is a different method.

### 5. Lint

`ruff check --select F --output-format concise <file>` at the head: `game.py` 33, `turn_state.py` 0, `library_search.py` 0, `lander.py` 0, `replacements.py` 0, `handlers/library.py` 0. Equal to step 0.

### 6. The server imports

`python3 -c "import src.server.main"` exits 0. The new module-level `from .turn_state import _get_rng` in `game.py`, `library_search.py`, `lander.py`, `replacements.py` and `handlers/library.py` makes no import cycle: `turn_state.py` imports only `types.py`.

### 7. The recordings

Recorded at the head into scratch, every mode and the Depths log (`PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.json`, `PYTHONHASHSEED=0 PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/depths_log.json`), each compared with its fixture over every snapshot and every path:

| Mode | Head against fixture | Cause |
|---|---|---|
| mtg | differs from snapshot 0, 160 of 160 | the deal: the human's first hand was 7 cards (Shoot the Sheriff, Swamp, …) and is now a mulligan to 6 (Stock Up, Duress, …); the rest of the game follows |
| hearthstone | differs from snapshot 0; 50 snapshots become 52 | the deal, and the first player: the bot now goes first (the human's first hand holds The Coin, `turn_number` 2). `shuffle_turn_order` still reads the global `random`, which the library shuffles no longer advance |
| pokemon | differs from snapshot 0; 64 become 46 | the deal (human's opening hand and active Pokémon, Pidgey → Charmander); the winner changes (`#2` → `#3`) |
| minecraft | differs from snapshot 0; 136 become 134 | the deal |
| finance | differs from snapshot 0; 150 become 144 | the deal |
| depths | equal | see below |
| yugioh, cats, clankers, scp | equal | they deal in their own setup, not through `Game.shuffle_library` |
| Depths log (`test_depths_event_log_unchanged`) | differs at event 2 (`GAME_START`'s first player), 665 events become 649, 29 turns become 30, the winner renumbers to the same id (`#7`) | `DepthsTurnManager.setup_game` picks the first player from `state._rng` when it exists, else a fresh `Random(rng_seed)`: at the base `_rng` did not exist yet, at the head the deal's two `shuffle_library` calls built and advanced it. Its second shuffle (`depths_turn.py:248`, global `random`) now starts from another position on another input order (read from the code) |

The brief guessed the Depths client state would change. It does not (equal over all 164 snapshots). The reason, read from the code: the recorder seeds the global `random` with the same seed it sets as `rng_seed`, and nothing in the Depths match route draws from the global stream before the deal, so `Random(seed)` at the head gives the same two shuffles the seeded global stream gave at the base, and nothing later in that server game reads the global `random` in a way that shows.

**Check of the cause** ("Recordings" item 3): a scratch copy of the head (`git archive HEAD src tests data scripts pytest.ini`, outside the repository) with commit `651925843`'s change to the five files reversed (`git show 651925843 -- <files> | patch -R -p1`; step 1 and step 4 kept), recorded the same way: every recording, all ten modes and the Depths log, equals its fixture (`mtg: EQUAL snapshots fixture=160 recording=160` … `depths_log: EQUAL events fixture=665 recording=665`). So step 2's six sites cause every difference, and step 1 changes no recording.

No recording is committed. The integration re-records `mtg`, `hearthstone`, `pokemon`, `minecraft`, `finance` and the Depths log on the merged head.

### 8. suite_diff

The full suite and the direct-run files at `8094eea17` (the step-4 commit; the only later commit adds this report), with the run's own commands:
`python3 <scratch>/hd/base3/run_suite.py <worktree> <scratch>/hd/w3/ENG-RNG after`, then
`python3 <scratch>/hd/base3/suite_diff.py <base3>/base.xml <unit>/after.xml --deleted --direct <base3>/base_direct.txt <unit>/after_direct.txt`.

Head run: `255 failed, 14462 passed, 205 skipped, 163 xfailed, 51 warnings in 290.91s` (base: 249 failed, 14457 passed, 205 skipped, 163 xfailed). suite_diff:
```
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[minecraft]: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]: passed -> failure
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[pokemon]: passed -> failure
CHANGED  tests.test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture: passed -> failure
NEW      tests.test_engine_rng::<the 11 tests of proof 1>: passed
15074 base ids, 15085 after, 17 differences
```
The direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty). No test file was deleted.

Every difference is of an allowed kind:
- the 11 new ids, all passed;
- the five recordings and the Depths log, changed on purpose by step 2 (proof 7, with the cause check). Expectation for the integration: re-record `mtg`, `hearthstone`, `pokemon`, `minecraft`, `finance` (`python3 -m tests.server.snapshot_recorder <mode> --write`) and the Depths log (`PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --write`) on the merged head, after checking the differences named in proof 7.

No other test changed outcome, so no test whose result depended on a deal fixed by the global seed flipped.

Reruns: the six changed ids twice at the base checkout (`hd-bots`): `6 passed` both times; twice at the head: `6 failed` both times. `tests/test_engine_rng.py` twice at the head: `11 passed` both times. No id is flaky.

### 9. The real path: the server's seeded Magic deal

A scratch probe calls `create_match` (human against bot, `game_mode="mtg"`, decks `mono_red_netdeck` and `golgari_midrange_netdeck`) with `create_session` patched to set `rng_seed = 7`, as the recorder does, under `random.seed(1)` and `random.seed(2)`, and compares each seat's library and hand by name:
```
base: same deal for the human: False | same deal for the bot: False
head: same deal for the human: True | same deal for the bot: True
```

## The replay test

`test_seeded_magic_games_replay_identically_in_two_processes` (step 3):

- **Cases:** 8. Served deck `i` against `(i + 3) % 8` in `ALL_DECKS` order, `rng_seed = seed_for(0, "eng-rng", i)` (plus 10,000 in run C) set before any card enters a library, decks loaded with `load_deck(ALL_CARDS, deck)`, both libraries shuffled with `shuffle_library`.
- **Players:** both AI seats on a random-legal policy, each seat with its own `bot_rng(seed_for(0, "eng-rng-bot", i))`: a uniform pick from `legal`, a uniform random subset of the legal attackers, no blocks, every hand kept. Pending choices take the engine's first-option rule. `AIEngine` is not used.
- **Digest:** after each of 10 turns, `state_digest(game)` (one argument) and a sha256 of the event types the turn appended to `state.event_log`.
- **Runs:** A `PYTHONHASHSEED=1`, global seed 1001; B `PYTHONHASHSEED=2`, 2002; C as A with every `rng_seed` plus 10,000. The global `random` is seeded before each game is built.
- **Result at the head:** A equals B in all 8 cases; C differs from A in all 8. All 8 cases play the full 10 turns. **At the base:** A and B differ in all 8 cases at the first turn; C equals A in all 8.
- **Time per subprocess:** 2.1 s alone (A); 6.3 to 7.9 s timed while the recordings ran (A 7.27 s, B 6.33 s, C 7.93 s). The whole test takes 4.5 s alone.
- **Step 3.6's second form was not needed:** A and B agree with real `uuid4` ids and different `PYTHONHASHSEED`, so nothing on this path orders by id value or string hash.

## What stays on the global `random` (checked at the head)

Engine:
- `src/engine/mode_adapter.py:509-511`, `HearthstoneModeAdapter.shuffle_turn_order` (the first-player shuffle): HS-6 (W4); MC-3 owns the file in W3.
- `src/engine/cats.py:282-284`, `:411-413`, `:833-835` (`rng = random` when no seed): CATS-4, CATS-5.
- `src/engine/clankers.py:296-298` (`rng = random`): CLK-3. `src/engine/clankers_turn.py:505-518` (`_get_rng` falls back to an OS-seeded `random.Random()`): CLK-7.
- `src/engine/depths_turn.py:248` (the second library shuffle) and `:252-254` (the first player from a fresh `Random(rng_seed)` when `_rng` is unset): DEP-8.
- `src/engine/finance_turn.py:1488` (`random.choice(hand)`): FIN-4.
- `src/engine/scp.py:299-313` (`game_rng` returns the module when no seed): the SCP track.
- `src/engine/yugioh_turn.py:87` (shuffle) and `:94` (first player): YGO-7.

Cards (no served deck reaches one; PLAN §4.9 and §7 place them):
- `src/cards/interceptor_helpers.py:4391` (`make_top_n_land_pick`, `_rnd.shuffle`) and `:4846` (`reveal_top_n_with_distinct_filter`, `_random.shuffle`).
- `src/cards/avatar_tla.py:5235-5236` (Seismic Sense), `src/cards/outlaws_thunder_junction.py:4492-4493` (Pillage the Bog), `src/cards/final_fantasy.py:4473` and `:4503` (Sin, Spira's Punishment).
- `src/cards/finance/fina/quant.py:1036-1041` (falls back to the module with no seed): FIN-7.

## What this brief asked that I did not do

Nothing. One reading to name: the brief gives each seat `bot_rng(seed_for(0, "eng-rng-bot", i))`, "one per seat"; I took it literally, so the two seats hold separate `random.Random` objects built from the same seed.

## Breaks met that belong to another unit

- `src/engine/types.py:1638-1641`: the comment above `rng_seed` says it is for coin flips "used by tests"; it now seeds every shared-engine shuffle. Should say: "The game's RNG seed. `turn_state._get_rng` builds `random.Random(rng_seed)` at first use and keeps it on `state._rng`; with no seed it is seeded from one draw of the global `random`." No unit edits `types.py`; PLAN §7's `types.py` list.
- `tests/test_hearthstone_rng.py::_play_case`'s docstring says the library shuffles and the first-player shuffle draw from the global `random`. Should say: "The first-player shuffle still draws from the global `random` (it lives in `mode_adapter.py`, HS-6), so it is seeded with the case seed for setup, then reseeded with ``perturbation``: what follows must depend only on ``state.rng_seed``." The wave's integration.
- `tests/test_pokemon_rng.py:4` says the state's RNG is "unseeded when that is ``None``". Should say: "(seeded from one draw of the global ``random`` when that is ``None``)". The wave's integration.
- `src/engine/lander.py`: `_resolve_lander_search`'s `turn_data['_library_search_resolver']` hook has no setter anywhere in `src` or `tests` (`git grep -n _library_search_resolver` finds only `lander.py`), so the stub always runs and takes the first basic land without a choice. Not in this unit's lines; an MTG-track item.
- `src/ai/depths_adapter.py:435`: `DepthsAIAdapter.rng` is `random.Random()` from OS entropy when no `rng` is passed, as FIN-3 found for Finance. DEP-8 / the Depths bot unit.
