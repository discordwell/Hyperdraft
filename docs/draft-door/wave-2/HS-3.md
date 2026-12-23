# HS-3: Hearthstone draws from the game's own RNG, and Nightmare casts

Wave 2. Needs HS-1 (merged at `2ecfae5aa`). Later units that build on it: HS-4 (W3, one cost function), HS-9 (W6, the port, whose redeal reseeds `state._rng`), HS-11 (W7, the bar's paired seeds). Plan: `docs/draft-door/PLAN.md` §4.7 (Hearthstone, row HS-3) and §4.8. Brief written 2026-12-13. Every path and line number below is as it stands at `2ecfae5aa` on `hd-bots`; if one has moved at your base, find the code by name.

## Goal

The owner asked for a good non-LLM bot in every game. The plan's bot (PLAN §1.3-1.4) searches copies of the game that it re-deals from its own view. The ladder that judges it (§1.10) plays each seed twice, seats swapped, with identical shuffles. Both need every random effect to draw from an RNG that lives on the game state: then a seed reproduces a game, and a re-deal can reseed what comes next. Today every random effect of a Hearthstone card draws from Python's global `random`. This unit moves each of those draws to the state's RNG. It also fixes Nightmare, which crashes when it is cast.

When it is done:

- **A player** sees random cards behave as before: the same candidates and the same odds. Nightmare (a deckbuilder deck with Ysera draws it from Ysera's Dream) gives its minion +5/+5 and destroys it at the start of the caster's next turn, instead of raising `NameError`.
- **A caller** sees three things. An HS game with `state.rng_seed` set plays the same in any process, whatever the global `random` holds after setup. Replacing `state._rng`, as the core's `redeal_pools` does (`src/ai/core/fork.py:124`), changes every later random effect. No Hearthstone engine or card module imports `random`.

## Read first

- PLAN §1.3 (`redeal` reseeds `state._rng` and any per-game RNG), §1.10 (paired seeds), §2.1, §4.2 ("Recordings", "A test that fails at the base", "Machine"), §4.3 (the owners of `game.py`, `mode_adapter.py` and `turn_state.py` this wave), §4.7 row HS-3, §4.8 (row "Hearthstone's Nightmare raises `NameError`", and the paragraph under the table on the first-player shuffle), §7 (risk "Pairing breaks until a game's RNG moves").
- `docs/draft-door/games/hearthstone.md` §4 ("What the engine gives a bot today", the RNG bullet) and §7 unit 8.
- `docs/draft-door/wave-1/reports/HS-1.md`: the 12 duplicated cards now live only in `classic.py`, and `basic.py` imports them; "Breaks met" names Nightmare.
- `docs/draft-door/wave-1/reports/INTEGRATION.md`: "Hearthstone (HS-3, HS-5)", "Coordinator", and "Closing" (how a changed recording is checked).
- `docs/draft-door/wave-1/reports/CORE-1.md`: `state_digest`, and `tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random`, the AST check this unit copies and widens.
- Code: `src/engine/turn_state.py:125-132` (`_get_rng`), `src/engine/types.py:1638-1642` (`rng_seed`), `src/ai/core/fork.py:97-124` (`redeal_pools`) and `:182-199` (`state_digest`), `tests/ai/core/conftest.py:106-130` (a headless seeded HS game with bots on both seats).

## Files you own

- Edited, random draws only: `src/cards/hearthstone/{basic,classic,druid,hero_powers,hunter,mage,paladin,priest,rogue,shaman,stormrift,warlock,warrior}.py`. `classic.py` also gets Nightmare's imports.
- `src/engine/hearthstone_{combat,legal_actions,mana,turn}.py` are in the plan's row, but they draw nothing at random today (see "What is true now"). Expect no change to them.
- New: `tests/test_hearthstone_rng.py`, `tests/test_hearthstone_nightmare.py`.
- Edited where a test depended on which card draw it got: `tests/hearthstone/unhappy/test_hs_unhappy15.py` (the two Nat Pagle tests), `tests/hearthstone/unhappy/test_hs_unhappy96.py` (`TestRagnaros::test_ragnaros_single_enemy_always_hits`), and any other test under `tests/hearthstone/`, `tests/test_hearthstone*.py` or `tests/test_hs*.py` that step 6 finds.
- Edited, one line each, where a script reproduces an HS game by seeding the global `random`: `scripts/play/hearthstone_codex_match.py` (`:163-164`), `scripts/play/stormrift_play.py` (`:242-248`), `scripts/play/variant_tournament.py` (two lines: the HS game built at `:445`, and the Pokémon game built at `_pkm_run_one`, `:256`, for PKM-2; nothing else). You are the only wave-2 unit that edits `variant_tournament.py` (decided by the brief checker, 2026-12-13: PKM-2's brief had the Pokémon line, and one file has one owner).

## Do not touch

- `src/engine/game.py` (ENG-ZONE this wave). Its `shuffle_library` (`:1336-1342`) shuffles with the global `random` until ENG-RNG (W3).
- `src/engine/mode_adapter.py` (SRV-2 this wave). `HearthstoneModeAdapter.shuffle_turn_order` (`:508-512`, called from `game.py:914`) stays on the global `random`; HS-6 (W4) moves it.
- `src/engine/turn_state.py` (ENG-RNG, W3). Import `_get_rng` from it; do not edit it.
- `src/cards/interceptor_helpers.py` (ENG-ZONE), `src/engine/pipeline/**` (MTG-16), `src/server/**` (SRV-2), `src/ai/**`, `tests/ai/core/**`, `tests/conftest.py` and `pytest.ini` (T2), `tests/fixtures/client_state/*.json.gz` (the wave's integration re-records, §4.2).
- What a random card can pick, and how likely each pick is. Add no target spec and fix no card that picks at random where its text names a choice: HS-7 owns the 19 random-target deck cards, and Arcane Missiles' minions-first pool (`classic.py:156-157`) is the same kind. Do not fix the human path's dropped targets (HS-6).
- The 60 unused imports ruff F401 reports in these files: not this unit's.

## What is true now

- **The draws.** An AST census of calls into the `random` module, aliases included (`knife_juggler_setup` imports it as `rng`, `classic.py:522`), finds 138 calls in 13 card files: `basic` 2, `classic` 29, `druid` 12, `hero_powers` 3, `hunter` 6, `mage` 2, `paladin` 10, `priest` 11, `rogue` 8, `shaman` 9, `stormrift` 23, `warlock` 14, `warrior` 9. They are 131 `choice`, 5 `sample` and 2 `random` (Tinkmaster Overspark, `classic.py:3210`; Nat Pagle, `:3515`). There are 19 import statements: a module-level `import random` in 12 files, and function-level ones at `classic.py:135`, `:231`, `:271`, `:522` and `hero_powers.py:308`, `:438`, `:460`. `riftclash.py`, `frierenrift.py`, `tokens.py`, `heroes.py`, `decks.py` and `__init__.py` draw nothing. The four engine files `src/engine/hearthstone_*.py` draw nothing and import no `random`.
- **The state RNG.** `_get_rng(state)` (`turn_state.py:125-132`) returns `state._rng`. On first use it creates it from `state.rng_seed` (`types.py:1642`), or unseeded from OS entropy when `rng_seed` is None. `session.add_cards_to_deck` already draws foils from it (`session.py:346-355`). `redeal_pools` replaces it (`fork.py:124`).
- **What stays on the global `random` in an HS game after this unit**: the library shuffles (`game.py:1336-1342`, ENG-RNG), the first-player shuffle (`mode_adapter.py:508-512`, HS-6), and the legacy bot's own noise (`src/ai/hearthstone_adapter.py:379`, `:385-386`, `:1907`, `:1946`, `:1953`; HS-13 deletes the bot). At difficulty `ultra` the bot's choices do not depend on what those draws return: `random_factor` and `mistake_chance` are 0 (`:82-93`), and the `ultra` attack path returns before the coin flips (`:1921-1943`). Measured on this code: five seeded games with both seats at `ultra` (Shaman-Hunter, Mage-Warrior, Paladin-Priest, Warlock-Druid, Rogue-Shaman), run twice with the bot's draws routed to two different seeds and under `PYTHONHASHSEED` 1 and 2, gave identical per-turn `state_digest`s. At `medium` the same check diverged at turn 2.
- **Nightmare** (`classic.py:2754-2797`, the card at `:2800-2806`) builds an `Interceptor` with `InterceptorResult`, `InterceptorAction`, `InterceptorPriority` and `new_id`. `classic.py` imports none of them: its imports (`:12-14`) bring `make_minion, make_spell, make_weapon` and `Color, Event, EventType, CardType, GameObject, GameState, ZoneType`. Ruff F821 reports the 7 uses at `:2771-2785` and nothing else in these files. Nightmare reaches a hand from Ysera's end-of-turn Dream (`DREAM_CARDS`, `:2870-2876`; `ysera_setup`, `:2878`). Ysera is in no fixed deck, but is in the deckbuilder's pool. Cast through `apply_hearthstone_action` (`hearthstone_legal_actions.py:115`; the spell effect runs at `:403` with the targets given), Nightmare raises `NameError: name 'Interceptor' is not defined`. With those five names injected into the module (probed, no file changed), a Chillwind Yeti targeted by Nightmare reads 9/10, still stands after the opponent's turn start, and is in the graveyard after the caster's next turn start.
- **Tests that depended on the draw.** This unit was simulated at the base: a scratch pytest plugin routed every card-file draw to a per-test RNG seeded by K. Over the 165 test files that touch Hearthstone (5,442 tests), for K = 1 to 10, three tests changed outcome with K and no other did:
  - `test_hs_unhappy15.py::test_nat_pagle_draws_with_favorable_rng` (`:349`, seeds the global `random` with 1): failed for 5 of 10 K.
  - `test_hs_unhappy15.py::test_nat_pagle_no_draw_with_unfavorable_rng` (`:362`, seed 0): failed for 5 of 10 K.
  - `test_hs_unhappy96.py::TestRagnaros::test_ragnaros_single_enemy_always_hits` (`:409`): failed for 4 of 10 K. It seeds nothing and passes at the base only because of where earlier tests leave the global stream. Its premise is false: the enemy hero is also a random enemy (`classic.py:2601-2611`).
- **Scripts that seed the global `random` to reproduce an HS game.** `hearthstone_codex_match.py:163`: its `run_fallback_match` is checked for determinism by `tests/test_hearthstone_codex_playtest.py::test_hearthstone_codex_fallback_match_is_deterministic`. `stormrift_play.py:242`: it replays a saved game from its seed and move log, so a replay diverges at the first random card unless the state RNG is seeded too. `variant_tournament.py:1079`: one `--seed` for the whole run; its HS games are built at `:445`. After this unit each of them reproduces card draws only if it sets `state.rng_seed`.

## Change

Reproduce first, write the tests before the source change, then change the source in separate commits. Commit each test with the change it proves.

1. **Reproduce at the base.**
   - Nightmare: a headless HS game built the way `new_hs_game` builds one (`tests/hearthstone/unhappy/test_hs_unhappy79.py:56-66`), a Chillwind Yeti on P2's battlefield, Nightmare in P1's hand, then `await apply_hearthstone_action(game, p1.id, {"type": "HS_PLAY_CARD", "payload": {"card_id": <Nightmare's id>, "targets": [<the Yeti's id>]}})`. It must raise `NameError`.
   - The census above: 19 imports and 138 calls.
   - The replay check of step 2 at the base: measured on this code, 16 of the 20 cases differ between A and B, and 0 differ between A and a run that changes only `PYTHONHASHSEED`.
2. **Tests first.** Each must fail at the base (shown by PLAN §4.2's form) and pass at your head.
   - `tests/test_hearthstone_rng.py::test_no_hearthstone_module_imports_random`. An AST scan of `src/engine/hearthstone_*.py` and `src/cards/hearthstone/*.py`: no `import random` under any alias and no `from random import`, at any depth in the file. This is stricter than CORE-1's check, which misses `import random as rng`. A card needs only `_get_rng`.
   - `::test_a_card_draws_from_the_state_rng_when_it_fires`. Ragnaros the Firelord on P1's battlefield (its interceptor is set up when it is created, `classic.py:2592`) and three minions on P2's. For each `a` in 0 to 19: build a fresh position, call `_get_rng(game.state)` once, set `game.state._rng = random.Random(a)`, seed the global `random` with `1000 + a`, emit a `TURN_END` for P1, and record the index of the damaged character in [P2's hero, minion 1, minion 2, minion 3]. Repeat with the global `random` seeded with `5000 + a`. Each `a` must give the same index in both passes, and the 20 indices must hold at least two different values. This is what a redeal needs: a card reads the state's RNG when it fires, not a generator it kept from setup.
   - `::test_seeded_games_replay_identically_in_two_processes`, the plan's proof. Twenty cases: case `i` uses seed `i + 1` and the class decks `CLASSES[i % 9]` against `CLASSES[(i + 4) % 9]`, over the nine classes of `HEARTHSTONE_DECKS`. For each case:
     1. Seed the global `random` with the case seed. This fixes the library shuffles and the first-player shuffle, which live in other units' files.
     2. Build the game as `tests/ai/core/conftest.py:106-130` does, with `state.rng_seed` set to the case seed and `HearthstoneAIAdapter(difficulty="ultra")` on both seats, and `await game.start_game()`.
     3. Reseed the global `random` with the run's perturbation.
     4. Call `run_turn()` until the game ends or 40 half-turns have passed, and record `state_digest(game)` after each turn.

     Run all 20 cases in two subprocesses: A under `PYTHONHASHSEED=1` with perturbation 1001, and B under `PYTHONHASHSEED=2` with perturbation 2002. Every case's list of digests must be equal in A and B. Run a third subprocess C, the same as A but with `state.rng_seed` set to the case seed plus 10,000: at least one case must differ from A, which shows that the cards draw from the state RNG. Keep the game driver in one helper that names the bot, so that HS-9 or HS-13 can swap it when the legacy bot goes. Engine code prints to stdout, so return the cases' JSON on a channel those prints cannot corrupt (the recorder redirects stdout to stderr, `tests/server/snapshot_recorder.py:1094`). On this code one process plays all 20 cases in under 2 s.
   - `tests/test_hearthstone_nightmare.py`: step 1's Nightmare case as a test. After the cast the Yeti is 9/10. After a `TURN_START` for P2 it is still on the battlefield. After a `TURN_START` for P1 (the payload `hearthstone_turn.py:569-575` emits) it is in the graveyard.
3. **Nightmare, in its own commit.** Add `Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, new_id` to `classic.py`'s import from `src.engine.types`. Nothing else in `nightmare_effect` changes.
4. **The draws, in their own commit.** Replace each call with the same method on `_get_rng(<state>)`, imported from `src.engine.turn_state`: `random.choice(x)` becomes `_get_rng(state).choice(x)`, and the same for `sample` and `random`. Rules:
   - Use the state the function is called with: `state` in an effect, battlecry or deathrattle, and the handler's own `s` in an interceptor handler. Call `_get_rng` at the moment of the draw. Never keep a generator in a closure or a module global, and never create a `random.Random` in a card.
   - Keep each candidate list, its order and the number of draws exactly as they are. Lists built in zone order stay in zone order. Never sort candidates by id: ids come from `uuid4`.
   - Delete all 19 import statements.

   A codemod is safer than hand edits for 138 sites: rewrite each call to use its enclosing function's `GameState` parameter, and list every site whose function has none, to fix by hand. The census test is the proof either way.
5. **Scripts, in their own commit.** Where each script seeds the global `random` and builds the game, also set `game.state.rng_seed`: to `seed` in `hearthstone_codex_match.py` and `stormrift_play.py`; in `variant_tournament.py`'s HS game, to `random.getrandbits(64)` drawn from the seeded global stream, so one `--seed` still reproduces the run. In the same file, after `game = Game(mode="pokemon")` in `_pkm_run_one` (`:256`), add `game.state.rng_seed = random.getrandbits(64)` too: PKM-2 moves Pokémon's shuffles and flips onto the state RNG this wave, and without the line `--seed` would stop fixing Pokémon deals once both merge. Keep the `random.seed` calls: the shuffles still use the global `random`.
6. **Tests that depended on the draw.**
   - In the two Nat Pagle tests, set `game.state.rng_seed` to the value each passes to `random.seed` (1 and 0), after `new_hs_game()` and before the trigger. `random.Random(n).random()` returns the same first value as `random.random()` after `random.seed(n)` (0.134 for 1, 0.844 for 0), so each test keeps its meaning.
   - Rewrite the Ragnaros test to the card's text: exactly one 8-damage `DAMAGE` event, aimed at P2's hero or the Yeti. Keep its id and correct its docstring.
   - Then look for any other. Run the HS tests (`tests/hearthstone`, `tests/test_hearthstone*.py`, `tests/test_hs*.py`, `tests/ai/core`) under a scratch pytest plugin, kept outside the repo and loaded with `-p`, that sets `rng_seed` to K on every new `GameState` whose `rng_seed` is None, for K = 1 to 8. A test whose outcome changes with K depended on the draw. Make it fix its outcome by its position or by `state.rng_seed`, and list it.
7. **The recording.** Record the Hearthstone game to a scratch file (`python3 -m tests.server.snapshot_recorder hearthstone --out <file>`) and compare it with `tests/fixtures/client_state/hearthstone.json.gz`, using the recorder's `first_difference` (`snapshot_recorder.py:1050`). The recorded game's bot plays at `medium` and draws its noise from the global stream, and the cards no longer draw from that stream, so the recording changes if any card in that game drew at random. If it changes, find the first differing snapshot and show that it follows a card draw or a bot noise draw. Name it in your report, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]` as changed on purpose. Do not run `--write` and do not commit a fixture (§4.2).

## Open items the planner gave this unit

- **Nightmare raises `NameError` when cast** (HS-1, PLAN §4.8). Reproduce it first (step 1), then fix it (step 3). Its regression test is `tests/test_hearthstone_nightmare.py`.

## Proofs

1. `python3 -m pytest -q tests/test_hearthstone_rng.py tests/test_hearthstone_nightmare.py`: all pass at your head. At the base, by §4.2's form (reverse only your changes to the card files and scripts): the census test lists the 19 imports; the draw test finds an `a` whose index follows the global seed; the replay test reports the cases where A and B differ (16 of 20 on this code) and C equal to A in every case; the Nightmare test raises `NameError`. Show both runs.
2. `ruff check --select F821 src/cards/hearthstone src/engine/hearthstone_combat.py src/engine/hearthstone_legal_actions.py src/engine/hearthstone_mana.py src/engine/hearthstone_turn.py`: `All checks passed!` (7 errors at the base).
3. `python3 -c "import src.cards.hearthstone"` and `python3 -c "import src.server.main"`: both exit 0.
4. `python3 -m pytest -q tests/test_hearthstone*.py tests/test_hs*.py tests/hearthstone tests/ai/core`: green. Step 6's eight runs: every test has the same outcome for every K.
5. The recording, as in step 7: changed or unchanged, and if changed, the first difference and its cause.
6. suite_diff (PLAN §2.1, command below): the only differences are the new ids of the two new test files and, if step 7 found a change, the Hearthstone recording id (passed at the base, failed at your head until the integration re-records). The three edited tests keep their ids and pass at both commits. Explain any other difference or fix it.

## What must not change

- Every random effect's candidate pool, its order, its number of draws and each pick's probability.
- Every deck list, card text and stat line: `tests/test_hearthstone_one_definition.py` passes unchanged (it records the decks' effect-function names too).
- How the legacy bot decides, except through the game positions it now meets.
- Every file under "Do not touch".
- **Recordings** (PLAN §4.2): a deliberate change to how a game plays or what the server sends changes that game's recording. Record to a scratch file, check that every difference is the intended one, name each with its cause, and list the recording test's id as changed on purpose. The wave's integration re-records on the merged head; no unit commits a recording.

## Rules every wave-2 unit follows

- **Base.** Use the wave-2 base commit the coordinator names. Its code equals hd-bots at `2ecfae5aa`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. To put one file back, use `git checkout -- <file>`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Run no tournament, no ladder and no long-lived process, and never stop a process by pattern.
- **A test that fails at the base** (PLAN §4.2). `PYTHONPATH=<hd-bots>` does not run the base: pytest imports your worktree's `src`. To show a test failing at the base, reverse only your source change in your worktree (`git diff <base>..HEAD -- <source files> | git apply -R`), run the test, then run `git checkout -- <those files>`.
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base; the run's prompt says where they are. If you have none, make them at your base before your first edit, with the two commands at the top of `scripts/safety/suite_diff.py`. At your head, run the same two commands into `after.xml` and `after_direct.txt`, outside the repo, then `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`. Rerun each differing test id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **Public repository.** Commit no key, token or private path.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each test that must fail at the base, both runs.
- The census at the base and at your head (imports and calls per file), and the names of the cards whose effects draw from the state RNG, by file. HS-7 needs the random-target cards and HS-9 the chance actions (PLAN §1.4 step 5).
- The replay check: the cases where A and B differ at the base, the same count at your head (0), and the cases where C differs from A.
- Every test id added, deleted, or whose outcome changed, with the reason; every test edited, with the reason; what step 6's eight runs found.
- The Hearthstone recording: changed or unchanged; if changed, the first differing snapshot and its cause.
- For HS-13: the new tests that import `src/ai/hearthstone_adapter.py` (the replay test's driver), which HS-13 must repoint when it deletes the adapter.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
