# PKM-2: Pokémon dead backend out, and the game's randomness on the state

Wave 2. Needs T1a (merged). Later units that build on it: PKM-3 (W3, the legality gate, same engine files), PKM-8 (W6, the fork and redeal tests read `state._rng`), PKM-9 (W7, deletes the legacy bot and `brv_spice_event_trace.py`). Plan: `docs/draft-door/PLAN.md` §4.7, Pokémon table, row PKM-2. Brief written 2026-12-13. Line numbers are at `hd-bots` `2ecfae5aa`.

## Goal

The owner asked for the badly written code torn out, the dead code deleted, and a good bot per game. This unit does two things for Pokémon.

1. **Dead backend out** (`pokemon.md` U2, without the shim): a board evaluator nobody calls, a probe for a bot method that does not exist, a turn-manager method nobody calls, five run-once scripts, an experiment folder at the repository root and a pipeline record.
2. **The game's randomness on the state** (`pokemon.md` U5). Today every Pokémon shuffle and coin flip calls Python's global `random` (10 sites, listed in step 4). The legacy bot draws its noise from the same stream. So a seed cannot fix a deal: whatever else draws from `random` changes the cards. The ladder plays each seed twice with the seats swapped and needs both games dealt alike (PLAN §1.10). CORE-1's `fork_for_seat` reseeds `state._rng` to hide the future from a searching bot (`src/ai/core/fork.py:124`), which works only if the game draws from `state._rng`. After this unit, every Pokémon shuffle and flip draws from `_get_rng(state)` (`src/engine/turn_state.py:125-132`), which is built once from `state.rng_seed`, or unseeded when that is `None`.

What changes for whom:

| Who | At the base | After PKM-2 |
|---|---|---|
| A player in a live match | Deals and flips are random | The same. The server sets no seed, so `_get_rng` is unseeded |
| A caller that sets `game.state.rng_seed` (the recorder, the ladder, tests) | The seed is ignored. The deal follows the global `random` | The same seed gives the same game, whatever else used the global `random` and whatever `PYTHONHASHSEED` is |
| A caller that seeds only the global `random` to fix a deal (the Codex referee, the card-fire probe test, one BRV test, `variant_tournament --seed`, whose line HS-3 adds) | Reproducible | Reproducible again only because this unit makes each one set `state.rng_seed` (step 4c) |

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN §4.7 Pokémon table, row PKM-2 (`PLAN.md:578`), and rows PKM-3, PKM-8 and PKM-9 for what comes later. §1.10 (paired seeds). §2.1 (the proof rule: suite_diff, id-free comparisons). §2.5 (every engine gets a replay-determinism test). §4.2 ("Files", "A test that fails at the base", "Recordings"). §4.3 (SRV-2 owns `src/server/**`, ENG-ZONE owns `src/engine/game.py`, T2 owns `README.md` and `.gitignore` this wave). §5, the row on id values and string hashing (an RNG unit's replay test runs under two `PYTHONHASHSEED` values). §6 ask 6 (Beyond Ravnica stays untouched).
- `docs/draft-door/games/pokemon.md` §5 items 2, 3, 7, 11 and 12 (this unit), and items 6, 9, 10, 13, 14, 15 and 16 (other units' work, so you know what to leave). §7 units U2 and U5. This brief overrides the note where they differ. Item 11 lists `brv_spice_event_trace.py` as run-once, but it has live callers (see "Do not touch"). Item 12 names three BRV docs, and two of them have live readers.
- Wave-1 reports: `wave-1/reports/T1a.md` (what runs under pytest now; `diagnose_card_fire.py` is Pokémon only). `wave-1/reports/CORE-1.md` (`renumber`, `game_ids`, and the redeal that reseeds `state._rng`). `wave-1/reports/SRV-1.md` lines 43-45 (how the recorder seeds a game). `wave-1/reports/INTEGRATION.md` lines 196-199 (the Pokémon intake) and lines 265-275 (how a recording was re-recorded and checked).

## Open items

The planner placed no wave-1 open item on PKM-2. These nearby items belong to other units. Leave them: the 30-second End Turn wait after a bot win (`pkm.py:261-268`, SRV-2), one bot adapter for every seat (`pkm.py:28-41`, PKM-3), `diagnose_card_fire.py` driving the BRV guild decks (PKM-9), and the 14 stale BRV strict xfails (ask 6).

This brief adds one finding of its own. Reproduce it first (step 4c). Callers that seed only the global `random` stop fixing the deal once the engine draws from `state._rng`. Measured on the brief writer's scratch prototype of this change (`hd/w2/_plan/pkm2/proto/` in the run's scratch folder): with only the engine changed, `tests/test_pokemon_codex_playtest.py::test_pokemon_codex_fallback_match_is_deterministic` fails (its two runs open with different first actions), and `tests/test_card_fire_debug.py` failed in 3 of 12 runs. Its asserts on Voidmage Apprentice's draws and scores depend on the deal.

## Files you own

- `src/engine/pokemon_turn.py`, `src/engine/pokemon_combat.py`, `src/engine/pokemon_status.py`
- `src/cards/pokemon/sv_starter.py`: only `import random` (`:10`) and the four shuffles (`:190`, `:316`, `:561`, `:704`)
- `src/ai/pokemon/scoring.py`, `src/ai/pokemon/adapter.py`: the dead parts and unused names only (step 1)
- `src/cards/pokemon/_tool_helpers.py`: the docstring sentence at `:217-218` only
- Deleted: `scripts/play/pokemon_spice_loop.py`, `scripts/play/brv_spice_smoke.py`, `scripts/play/pokemon_deck_quality_report.py`, `scripts/stress/stress_test_pokemon.py`, `scripts/fetch_pokemon_set.py`, `tests/test_pokemon_spice_loop.py`, `codex-pokemon-strategy/` (6 tracked files), `docs/sets/pkm_brv_spice_v1_validation.md`
- `tests/test_pokemon_deck_quality.py`: the two tests that run the deleted report script (`:52-76`, `:79-96`), and the imports they alone used
- The callers of the old seeding (step 4c), one small edit each: `scripts/play/pokemon_codex_match.py` (`:100`), `scripts/play/diagnose_card_fire.py` (`_run_pokemon_diagnostic_game`, `:156-165` and `:195`), `tests/test_card_fire_debug.py` (`_probe`, `:13-33`), `tests/test_beyond_ravnica_full.py` (`:87`). The fifth caller, `scripts/play/variant_tournament.py` (`_pkm_run_one`, `:256`), is HS-3's file this wave: HS-3 adds the Pokémon seed line there beside its own (decided by the brief checker, 2026-12-13). Do not edit it.
- New: `tests/test_pokemon_rng.py`

The `_tool_helpers.py` docstring, `tests/test_pokemon_deck_quality.py`, `tests/test_pokemon_spice_loop.py` and the four callers are not in the plan's row. Each one names, tests or depends on something this unit deletes or changes, and PLAN §2.1 moves such callers in the same unit. No other wave-2 unit owns any of them.

## Do not touch

- `src/server/**`, `src/server/modes/pkm.py` included (SRV-2). `src/engine/game.py` (ENG-ZONE). `src/engine/turn_state.py`: import `_get_rng` and call it, but do not edit it (ENG-RNG, W3).
- `src/engine/pokemon_legal_actions.py` (PKM-3) and `src/engine/pokemon_energy.py`. The MTG no-op copies of `pokemon.md` §5 item 16 are not this unit's work.
- `src/ai/pokemon_adapter.py` (the shim) and its 13 importers (PKM-9). `src/ai/pokemon/{biases,brv_spice_scorers,brv_spice_attack_scorers,attacks,lethal,trainers,context,choices}.py` (PKM-9).
- The legacy bot's noise. `adapter.py` draws from the global `random` at `:899`, `:975`, `:980-981`, `:1023`, `:1525`, `:1534`, `:1756`, `:1764-1765` and `:1798`. That stays until PKM-9 deletes the bot. PKM-8's bot takes its randomness from `bot_rng`.
- `sv_starter.py` beyond the shuffles. `_choose_ai_*` (`:23-84`) is PKM-4's, and card effects are PKM-5's.
- Beyond Ravnica: `src/cards/pokemon/beyond/**`, `src/cards/pokemon/_helpers.py` (its own `random` calls stay) and `scripts/beyond/**` (ask 6). The one exception is the line in `tests/test_beyond_ravnica_full.py` (step 4c).
- `scripts/play/brv_spice_event_trace.py`. It is not run-once. `diagnose_card_fire.py:765` tells a `/card-fire-debug` user to run it, and `tests/test_trace_markers.py:135`, `:198`, `:208`, `:223` and `:242` import it. It goes in PKM-9, which repoints `/card-fire-debug`.
- `docs/sets/pkm_brv_spice_designs.md`: comments in six BRV card files cite it (`src/cards/pokemon/beyond/ravnica/{azorius,dimir,golgari,izzet,orzhov,simic}.py`). `docs/sets/pkm_brv_depth_audit.md`: `.claude/skills/spice-pass.md:47` names it as the skill's reference audit, and `tests/test_tool_paths.py` would fail on the missing path. `scripts/play/custom_set_depth_report.py:22` also names it.
- `scripts/play/pokemon_codex_match.py` beyond its one line. Its apply loop is PKM-3's.
- `docs/strategy/pokemon.md`, `src/cards/pokemon/deck_builder.py` and `deck_quality.py` (PKM-10). `prompts/ultra_ai/pokemon.md` (ask 2). Every frontend file.
- `README.md`, `.gitignore`, `.dockerignore`, `CLAUDE.md`: report their stale lines (step 3), do not edit them.
- `tests/fixtures/client_state/pokemon.json.gz`: never commit a recording (§4.2).

## Change

Commit each step on its own, deletions first (PLAN decision 9). Steps 1-3 change no behavior. Step 4 changes the deal on purpose.

0. **Worktree.** The worktree needs `src`, `tests`, `scripts`, `docs` and `data` (importing `src.ai` loads deck lists from `data/`). `codex-pokemon-strategy/` is outside the usual sparse list, so run `git sparse-checkout add codex-pokemon-strategy` before deleting it, or `git rm -r --sparse`. Before any edit, run `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py`. Measured at `2ecfae5aa`: `168 passed, 7 xfailed`.

1. **Dead code in the owned modules** (commit: `refactor(pokemon): delete the dead evaluator, tool probe and promote_active`):
   - `src/ai/pokemon/scoring.py`: delete `_evaluate_board` (`:1192-1269`, the end of the file) with its section header (`:1188-1190`), and drop its name from the module docstring (`:7`).
   - `src/ai/pokemon/adapter.py`: delete the wrapper `_evaluate_board` (`:515-516`). `src/ai/evaluator.py:91,161` has an MTG method with the same name. Leave it.
   - `src/engine/pokemon_turn.py`: the Tool-holder block (`:554-560`) asks the bot for `choose_tool_target`, which no adapter defines, so it always falls through. Replace the block with `holder_id = choose_tool_holder(player_id, self.state)`. Keep the fizzle branch that follows unchanged. In `src/cards/pokemon/_tool_helpers.py:217-218`, delete the sentence "AI-overridable in Phase 1a via ``PokemonAIAdapter.choose_tool_target``."
   - `src/engine/pokemon_turn.py`: delete `promote_active` (`:715-742`). Nothing calls it. Promotion happens in `PokemonCombatManager._choose_promotion` (`pokemon_combat.py:406`), and PKM-4 builds the human's promotion choice.
   - Unused names. `ruff check --isolated --select F --output-format concise` over `scoring.py`, `adapter.py`, `pokemon_turn.py`, `pokemon_combat.py`, `pokemon_status.py` and `sv_starter.py` reports 20 findings today: `adapter.py:13` `EventType`, `:20` `TRAINER_SCORERS`; `scoring.py:12` `random`, `:15` `ZoneType`, `:18` `EnergyPlan`, `:128` local `energy_system`; `pokemon_combat.py:20` `GameObject`; `pokemon_status.py:18` `Optional`, `:21` `GameObject`, `:22` four `Interceptor*` names, `:23` `new_id`; `pokemon_turn.py:20` `new_id`, `:22` `TurnState`, `:25-27` the three `TYPE_CHECKING` imports, `:421` local `old_card_def`. Remove each one. First grep that no module imports the name from that file. The package `__init__.py` and the shim import `TRAINER_SCORERS` and `EnergyPlan` from `trainers` and `context`, not from `adapter` or `scoring`. Rerun ruff, because the deletions above can orphan more names (check `PokemonEnergySystem` in `scoring.py`). Leave `import random` in the three engine modules for step 4.

2. **Run-once scripts** (commit: `chore(pokemon): delete the run-once scripts and their tests`):
   - Delete `scripts/play/pokemon_spice_loop.py`, `scripts/play/brv_spice_smoke.py`, `scripts/play/pokemon_deck_quality_report.py`, `scripts/stress/stress_test_pokemon.py` and `scripts/fetch_pokemon_set.py`.
   - Delete `tests/test_pokemon_spice_loop.py` (3 tests, all on the deleted loop). Delete `test_pokemon_deck_quality_report_writes_json_artifact` and `test_pokemon_deck_quality_report_can_focus_one_deck` from `tests/test_pokemon_deck_quality.py`, and the imports only they used (`json`, `subprocess` and `sys`; no other test in the file uses them at the base). The file's other tests (`deck_builder`, `deck_quality`) stay.
   - Known references outside these files: `README.md:50` names `stress_test_pokemon.py`. T2 owns `README.md` this wave and rewrites that line, so report it. `scripts/play/pokemon_spice_loop.py:30` imports the report script, and both go together. `docs/sets/pkm_brv_spice_v1_validation.md` names `brv_spice_smoke.py` and goes in step 3.

3. **The experiment folder and the pipeline record** (commit: `chore: delete codex-pokemon-strategy and the BRV spice validation record`):
   - `git rm -r codex-pokemon-strategy` (6 files: `.gitignore`, `README.md`, `compare_pokemon_strategies.py`, two JSON results, `strategy_notes.md`).
   - `git rm docs/sets/pkm_brv_spice_v1_validation.md`. No file names it.
   - Lines that still name the folder, all harmless patterns that no tool reads as a path: `.gitignore:39-48` (T2's file this wave), `.dockerignore:77`, and `CLAUDE.md:37` (its sparse-checkout list, which no unit edits). Report each one.

4. **Randomness on the state, test first** (commit: `fix(pokemon): draw shuffles and coin flips from the game state's RNG`):
   a. **Write `tests/test_pokemon_rng.py` and run it at the base.** All four tests below must fail there. Put that output in the report.
   - `test_a_seeded_game_does_not_follow_the_global_random`. Play one Fire against Water game (`make_fire_deck`, `make_water_deck`), with `PokemonAIAdapter(difficulty="ultra")` on both seats, to game over or 120 turns, with `game.state.rng_seed = S` set right after `Game(mode="pokemon")`. Use the heuristic "ultra" profile: it is the only one with `random_factor` and `mistake_chance` at 0 (`adapter.py:128-130`), so the legacy bot's noise cannot move the game. Run each game in a subprocess from the repository root, with `PYTHONPATH` set to that root. Run it twice per seed, once with `PYTHONHASHSEED=1` and `random.seed(1)` and once with `PYTHONHASHSEED=2` and `random.seed(2)`, for S in 1, 2 and 3. The two transcripts must be equal for each S.
   - `test_another_seed_deals_another_game`. Seeds 1 and 2 with the same global seed give different transcripts. This proves the seed reaches the deal.
   - `test_status_flips_follow_the_state_seed`. Whole games never reach the burn, sleep or confusion flips (measured below), so build those positions directly. Use an Active that is Burned and Asleep and run `run_checkup(state)` (`pokemon_status.py:108`). Use a Confused Active and run `PokemonCombatManager(state).declare_attack(attacker_id, 0)` (`pokemon_combat.py:85`). With `rng_seed` fixed, the flip results in the events (`PKM_COIN_FLIP` `result`, `PKM_CHECKUP_SLEEP` `flip_result`) are the same after `random.seed(1)` and after `random.seed(2)`. Over seeds 0 to 15, both heads and tails come up at each site.
   - `test_pokemon_rules_never_import_random`. This guards the bug class. Parse `src/engine/pokemon_{turn,combat,status,energy,legal_actions}.py`, `src/cards/pokemon/sv_starter.py` and `src/cards/pokemon/_tool_helpers.py` with `ast`. The test fails on any `import random` or `from random import ...`. The docstring names what is left out and why: `src/cards/pokemon/_helpers.py` and `beyond/**` (BRV, ask 6), and `src/ai/pokemon/**` (the legacy bot's noise, PKM-9).

   **The transcript.** It lists the events that `setup_game()` and each `run_turn()` return, each as its type name, its payload and its `source`. Make each payload JSON first: enums become names, sets become sorted lists, and any other object becomes its type name. After setup and after each turn, add every zone's card names in order, each in-play Pokémon's `damage_counters` and status conditions, and each player's `prizes_remaining`. Renumber ids with `src.ai.core.fork.renumber`. Do not copy the rule: T2 merges every copy into that function this wave. Pass the union of `game_ids(game)` taken after setup and after every turn, not only at the end. Objects leave `state.objects` mid-game (an evolution card at `pokemon_turn.py:440-441`, a Rare Candy Stage 2 at `sv_starter.py:420`). A probe that collected ids only at the end saw one seed's two runs differ by one raw id.

   b. **The change.** Replace each global `random` call with the same call on `_get_rng(state)` and the same arguments, so each site means what it meant. Each engine module imports `from .turn_state import _get_rng`, and `sv_starter.py` imports `from src.engine.turn_state import _get_rng`. Delete `import random` from all four files.

   | Site | Call |
   |---|---|
   | `pokemon_turn.py:90` (`setup_game`, library shuffle) | `_get_rng(self.state).shuffle(zone.objects)` |
   | `pokemon_turn.py:106` (first player) | `_get_rng(self.state).choice([0, 1])` |
   | `pokemon_turn.py:873` (`_check_mulligan`) | `_get_rng(self.state).shuffle(library.objects)` |
   | `pokemon_status.py:158` (burn), `:170` (sleep) | `_get_rng(state).choice(['heads', 'tails'])` |
   | `pokemon_combat.py:101` (confusion) | `_get_rng(self.state).choice(['heads', 'tails'])` |
   | `sv_starter.py:190` (Nest Ball), `:316` (Ultra Ball), `:561` (Iono), `:704` (Super Rod) | `_get_rng(state).shuffle(library.objects)` |

   `_get_rng` caches `state._rng` on its first call, so a caller must set `rng_seed` before `setup_game`.

   c. **Reproduce, then move the callers.** With 4b alone, run `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon_codex_playtest.py` and see `test_pokemon_codex_fallback_match_is_deterministic` fail. Then make each caller that seeds the global `random` to fix a Pokémon deal set the game's seed:
   - `scripts/play/pokemon_codex_match.py`: after `game = Game(mode="pokemon")` (`:100`), add `game.state.rng_seed = seed`. Keep `random.seed(seed)` (`:99`), because the fallback policy and the bot still draw from it.
   - `scripts/play/diagnose_card_fire.py`: `_run_pokemon_diagnostic_game` gets a keyword `seed: int | None = None`, and after `:195` sets `game.state.rng_seed = seed` when one is given. The CLI is unchanged.
   - `tests/test_card_fire_debug.py`: `_probe` passes `seed=20260529 + index` for game `index`. It keeps `random.seed(20260529)` for the bot and the BRV card code. Its docstring (`:16-18`) says the deal comes from the seed.
   - `tests/test_beyond_ravnica_full.py:87`: after `g = Game(mode="pokemon")`, add `g.state.rng_seed = 42` (the seed its test already uses).
   - `scripts/play/variant_tournament.py:256` needs the same line (`game.state.rng_seed = random.getrandbits(64)` after `game = Game(mode="pokemon")`). HS-3 adds it this wave; leave the file alone.
   - Do not change `scripts/beyond/wet_test/{multi_seed,round_robin}.py` (ask 6). Their `random.seed` no longer fixes the deal. Report it.

   d. Run `tests/test_pokemon_rng.py` five times. Every run passes. If one fails, the game depends on id values or set order somewhere. Find where, and fix it with a stable order in an owned file. If the dependence is outside your files, seed `uuid.uuid4` in the subprocess, as `tests/server/snapshot_recorder.py` `seed_ids` does, and report the dependence. On the prototype, seeds 5 and 6 each gave one transcript under (hash 1, global 1), (2, 2) and (3, 9). Two unseeded runs gave two different games.

**Measured on the prototype** (labelled, not a promise). Over 20 seeded "ultra" games, the sites reached were: setup shuffle 40, first-player flip 20, mulligan 19, Nest Ball 69, Ultra Ball 40, Iono 58, Super Rod 11. The burn, sleep and confusion flips were reached 0 times, which is why they get constructed tests. A whole game with its imports takes about 0.45 s.

## Proofs

Each proof is a command, and its output must show what is written here.

1. **Regression tests** in `tests/test_pokemon_rng.py`: all four fail at the base and pass at your head. Show the base run with PLAN §4.2's form: `git diff <step-3 commit>..HEAD -- src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_status.py src/cards/pokemon/sv_starter.py | git apply -R`, run the file, then `git checkout -- <those four files>`. Do not use the `PYTHONPATH=<hd-bots>` form.
2. **Pokémon tests, three runs.** `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py` three times at your head. Each run is green, with 168 − 5 deleted + your new tests passing and 7 xfailed. Then run `tests/test_match_replay.py tests/test_non_mtg_mode_health.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_ultra_telemetry.py tests/test_phase4_routes.py tests/test_auto_repair.py tests/test_deckbuilder_multigame.py` three times. These build Pokémon games and now deal at random where they set no seed. On the prototype they gave `210 passed, 14 xfailed` three times. A test that varies between runs gets `state.rng_seed` in its own file if that file is yours. Otherwise report it.
3. **No caller left.** `git grep -n -e _evaluate_board -e choose_tool_target -e promote_active -- src/ai/pokemon src/engine src/cards/pokemon scripts tests .claude` has no output. `git grep -n -e pokemon_spice_loop -e brv_spice_smoke -e pokemon_deck_quality_report -e stress_test_pokemon -e fetch_pokemon_set -e codex-pokemon-strategy -e compare_pokemon_strategies -e pkm_brv_spice_v1_validation -- .claude .codex scripts prompts src frontend/src tests Makefile deploy.sh Dockerfile` prints at most one line, `deploy.sh:142:  --exclude='codex-pokemon-strategy/scratch/' \`. That line is an rsync exclude pattern for the ignored scratch folder, already there at the base, not a reference to remove; it stays while any checkout holds that folder. (Amended by the wave's closer, 2026-12-13: the brief first said this grep prints nothing.) Report the hits outside those places: `README.md:50`, `.gitignore:39-48`, `.dockerignore:77`, `CLAUDE.md:37`, and the dated docs. `git ls-files codex-pokemon-strategy` has no output.
4. **No global random in the Pokémon rules.** `grep -n "random" src/engine/pokemon_*.py src/cards/pokemon/sv_starter.py` has no output. At the base it shows the 4 imports and the 10 call sites.
5. **Lint.** `ruff check --isolated --select F src/ai/pokemon/scoring.py src/ai/pokemon/adapter.py src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_status.py src/cards/pokemon/sv_starter.py` prints `All checks passed!` (20 findings at the base).
6. **Imports.** `python3 -c "import src.server.main"` exits 0. `python3 scripts/play/diagnose_card_fire.py --help` exits 0.
7. **The recording** (the rule below): the Pokémon recording at your head is stable, and every difference from the fixture traces to step 4.
8. **suite_diff** at your head, with `--deleted tests/test_pokemon_spice_loop.py`, which excuses that file's 3 ids. The differences printed are exactly these: the 2 deleted ids of `tests/test_pokemon_deck_quality.py`, the new ids in `tests/test_pokemon_rng.py` (passed), and `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` (passed → failed, on purpose). Nothing else changes. Direct-run exit codes do not change. At the step-3 commit the recording test still passes. Run it there once.

## What must not change, and the recording rule

- Rules and play, apart from where the random draws come from. The same moves are legal and every card does what it did. Steps 1-3 change no outcome.
- Live matches stay random (no seed is set on the server path).
- The other nine recordings: PKM-2 touches no other game's code, so `test_client_state_matches_recording` for the other nine modes passes at your head.

`tests/fixtures/client_state/pokemon.json.gz` records one seeded human-against-bot Pokémon game. The recorder seeds both the global `random` and `state.rng_seed` (`tests/server/snapshot_recorder.py:615`, `:256`). After step 4, the deal comes from the seed instead of the global stream, so the recorded game changes from its first snapshot. On the prototype the first difference was snapshot 0, `.state.players.#3.hand_size: 6 != 7`, with 96 snapshots at the base and 64 after. Then:

1. Record twice to scratch: `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon_head_1.json`, then `_2.json`. The two files must be byte-identical.
2. Compare with the fixture: `load_fixture("pokemon")` and `first_difference` from `tests.server.snapshot_recorder`. Report the first difference and both snapshot counts.
3. Counterfactual. Reverse only step 4's four engine files (the `git apply -R` form of proof 1) and record again. It must equal the committed fixture exactly. Then restore the files. This proves that the RNG move is the only cause.
4. List the recording test id as changed on purpose. Do not commit a recording. SRV-2 also changes this recording in wave 2, and the wave's integration re-records it once on the merged head (§4.2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Its code is `hd-bots` at `2ecfae5aa`. Work in your own git worktree. Under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first.
- **Precedence.** This brief wins over `PLAN.md` and the notes where they differ. Never edit `CLAUDE.md`.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it.
- **Git.** Commit each green step at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Run no tournament, ladder, server or long-lived process. The seeded games and the recorder runs take seconds and are allowed.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head, shown with PLAN §4.2's form.
- **Deleting a name or path.** First grep for it, and for its basename, in `.claude/`, `.codex/` (with `git grep ... HEAD` if the sparse checkout hides it), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/`, `tests/` and `frontend/src/`. A hit outside your files stops that deletion. Report it.
- **suite_diff.** The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base. The run's prompt names their folder. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py base.xml after.xml --deleted <test files you deleted> --direct base_direct.txt after_direct.txt`. Rerun each differing id twice at the base and twice at your head. An id that changes between runs of one commit is flaky: list it, and it does not count. Keep the XML out of the repository.
- **Public repository.** No key, token or local path of the owner's in anything you commit. Name scratch files relative to the run's scratch folder.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, including the four base failures of proof 1 and the codex-test failure of step 4c before its fix.
- The 10 RNG sites as changed, by file and line at the base.
- The recording: whether the two head recordings were equal, the first difference, both snapshot counts, and the counterfactual result.
- Every test id deleted, and every test id whose outcome changed, with the reason. Every test from proof 2 that varied between runs, and what you did about it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include `README.md:50` (T2), `.gitignore:39-48` (T2), `.dockerignore:77`, `CLAUDE.md:37` (the coordinating session), and the two BRV wet-test scripts whose seeds no longer fix a deal (ask 6).
