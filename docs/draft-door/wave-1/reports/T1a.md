# T1a report: Pokémon gates into pytest

Goal: make the Pokémon core-rule checks run under pytest, delete the dead SCP half of the fire-gate tool, and move the
MTG Pokémon Horizons tests out of the Pokémon file glob, so `scripts/ci_quick.sh pokemon` tests Pokémon.

Branch `hd-w1/T1a`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## What changed for a caller

- `pytest tests/test_pokemon.py` collects 55 rule tests. At the base it collected none (module skip).
- `pytest tests/test_pokemon_ai.py` collects 24 tests of decisions the bot makes in play. At the base: none.
- `pytest tests/test_card_fire_debug.py` collects the 3 Pokémon probe tests. At the base: none.
- `tests/test_pokemon_ui.py` is gone.
- `scripts/play/diagnose_card_fire.py` has no SCP path and no `--engine` or `--difficulty` flag.
- `/card-fire-debug` says Pokémon only.
- The `ci_quick.sh pokemon` selection (`pytest -q tests/test_pokemon*.py`) runs 129 Pokémon tests. At the base it ran
  294, of which 244 were the MTG set Pokémon Horizons, and skipped the 3 core files.

## Commits

In order:

- `ff98fc76b733a7df4da1b61d5ee9b1d7a228d19e` test(pokemon): run the core-rule checks under pytest
- `0f806821cc77b6610bf072fbf7640aec7401a8de` test(pokemon): run the bot's in-play decisions under pytest, drop the rest
- `ead6121721136e49fb3cd529b733544120ac0559` test(pokemon): delete test_pokemon_ui.py
- `25e97ea1a49f5b6d1dfd4caf698a817694d778eb` fix(card-fire-debug): drop the dead SCP probe, run the Pokemon tests under pytest
- `27df23104489c81059c0b26d2039eb90e64ec03d` test: rename the Pokemon Horizons tests to test_mtg_pokemon_horizons*
- this report's commit

## Files changed (added, removed)

| File | Added | Removed |
|---|---|---|
| `.claude/commands/card-fire-debug.md` | 10 | 63 |
| `scripts/play/diagnose_card_fire.py` | 19 | 343 |
| `tests/test_card_fire_debug.py` | 49 | 332 |
| `tests/test_pokemon.py` | 707 | 1012 |
| `tests/test_pokemon_ai.py` | 355 | 629 |
| `tests/test_pokemon_ui.py` (deleted) | 0 | 217 |
| `tests/test_pokemon_horizons.py` → `tests/test_mtg_pokemon_horizons.py` | 0 | 0 |
| `tests/test_pokemon_horizons_depth.py` → `tests/test_mtg_pokemon_horizons_depth.py` | 0 | 0 |
| `tests/test_pokemon_horizons_interceptors.py` → `tests/test_mtg_pokemon_horizons_interceptors.py` | 1 | 1 |
| `tests/test_pokemon_horizons_spice.py` → `tests/test_mtg_pokemon_horizons_spice.py` | 0 | 0 |
| `docs/draft-door/wave-1/reports/T1a.md` (this report) | new | 0 |

## Proofs

All at head `27df23104` unless marked base. Python runs use `PYTHONPATH=.` and `-p no:cacheprovider`.

1. The new tests are collected.
   `python3 -m pytest --collect-only -q tests/test_pokemon.py tests/test_pokemon_ai.py tests/test_card_fire_debug.py`
   ```
   tests/test_card_fire_debug.py::test_step_3_catches_a_scorer_that_returns_minus_100
   tests/test_card_fire_debug.py::test_step_0_catches_a_card_in_no_deck

   82 tests collected in 0.81s
   ```
   `tests/test_pokemon.py` alone: `55 tests collected in 0.38s`. At the base the same command printed
   `no tests collected in 0.29s`. The brief guessed about 71 for `test_pokemon.py`; its 160 checks group into 55
   rules (one test per rule).
2. Everything passes; no strict xfail was needed.
   `python3 -m pytest -q tests/test_pokemon.py tests/test_pokemon_ai.py tests/test_card_fire_debug.py tests/test_mtg_pokemon_horizons.py tests/test_mtg_pokemon_horizons_depth.py tests/test_mtg_pokemon_horizons_interceptors.py tests/test_mtg_pokemon_horizons_spice.py`
   ```
   326 passed in 1.96s
   ```
3. The probe still runs. `python3 scripts/play/diagnose_card_fire.py --help` exits 0 and lists `--card --p1 --p2
   --p1-bias --p2-bias --games --max-turns --quiet`. The command file's example,
   `python3 -m scripts.play.diagnose_card_fire --card "Voidmage Apprentice" --p1 dimir --p2 golgari --p1-bias lz_engine --p2-bias lz_engine --games 5 --max-turns 40 --quiet`,
   plays 5 games in 0.4 s and prints a full diagnosis (that unseeded run: Steps 1-3 PASS, Step 5 FAIL, `OVERALL:
   FAIL`, exit 1; the verdict depends on the draws).
4. The card-fire tests do not depend on test order or hash seed: 3 passed under `PYTHONHASHSEED` 0, 1 and 2, and
   `test_step_3_catches_a_scorer_that_returns_minus_100` passes alone.
5. `ci_quick.sh pokemon`'s selection, `python3 -m pytest -q tests/test_pokemon*.py`:
   head `129 passed in 2.49s`; base `294 passed, 3 skipped in 3.15s` (244 of the 294 were Pokémon Horizons).
6. Lint of the touched Python: `ruff check --isolated --select F scripts/play/diagnose_card_fire.py tests/test_pokemon.py tests/test_pokemon_ai.py`
   → `All checks passed!` (the base `diagnose_card_fire.py` had 4 findings: unused `Any`, `Callable`, `ZoneType`, `exc`).
7. No caller of the removed SCP code is left:
   `git grep -n "diagnose_scp\|_run_scp_diagnostic_game\|_resolve_engine\|_find_card_in_decks\|scp_has_ability\|scp_fire_threshold"`
   finds nothing (the only `--engine scp` hits are the unrelated `scripts/new_set/art_chatgpt_*` tools).
   `git grep -n test_pokemon_ui HEAD` at the base found only the file itself.
8. suite_diff, with the coordinator's `run_suite.py` at `27df23104489c81059c0b26d2039eb90e64ec03d`
   (pytest: `253 failed, 12223 passed, 20 skipped in 154.51s`; base: `253 failed, 12141 passed, 24 skipped`):
   ```
   python3 suite_diff.py base.xml after.xml --deleted tests/test_pokemon_ui.py --direct base_direct.txt after_direct.txt
   12418 base ids, 12496 after, 577 differences
   ```
   All 577 are expected and listed under the next two headings: 4 MISSING module-skip ids, 82 NEW passing ids,
   244 MISSING + 244 NEW ids that are the renamed Horizons tests with the same outcome (a script compared all 244
   pairs: identical, all passed), and 3 DIRECT lines. The full output is in the unit scratch folder,
   `hd/w1/T1a/suite_diff.txt`.

## Test ids deleted

Test files deleted: `tests/test_pokemon_ui.py` (its 21 checks passed at the base when run directly; under pytest
it was one skipped module id, `::tests.test_pokemon_ui`).

Test ids gone from pytest (each was a module-level skip at the base, never a test):
`::tests.test_pokemon`, `::tests.test_pokemon_ai`, `::tests.test_card_fire_debug`, `::tests.test_pokemon_ui`.

Checks deleted rather than ported (they ran only under `python tests/<file>.py`, never under pytest):

- `test_pokemon_ai.py`, 26 of 51 checks:
  - 5g "Board eval returns value in [-1, 1]": `_evaluate_board` has no caller (`git grep "_evaluate_board("` finds only
    its definition, its one-line wrapper, and the MTG evaluator's own method).
  - 2g "Choice Belt scores higher vs EX": neither served deck (`make_fire_deck`, `make_water_deck`, the only decks
    `match.py:505` and `bot_game.py:347` deal) holds Choice Belt, so the bot never calls this scorer in play.
  - 4e "EX deprioritized when behind on prizes" (`_score_basic_play`): no served deck holds a Basic ex.
  - 5a, 5b, 5c, 5e (16 checks): they assert constants of the difficulty table, not a decision.
  - 5f (7 checks): they assert `TurnContext` fields, the board reading, not a decision.
- `test_pokemon.py`, 2 of 160 checks: "No weakness match" repeated "Basic damage (no weakness/resistance)" (both
  `damage == 30` on the same call), and "Can place Pokemon in active spot" asserted the test's own list append.
- `test_card_fire_debug.py`: SCP tests 4-6 (14 checks). Test 4 ran `diagnose_scp` on synthetic telemetry; tests 5-6
  called `_run_scp_diagnostic_game`, which crashed at the base with
  `ModuleNotFoundError: No module named 'src.engine.scp_abilities'` and asked for the deleted
  `site_zero_masquerade` deck.

Kept from `test_pokemon_ai.py` (24 tests): 1a-1e, 2a-2f, 2h, 3a-3e, 4a-4d, 5d, 5h, 5i. 4d tests the heuristic
"ultra" profile's anti-lethal; that profile runs in play only in the case named under "Breaks" below.

## Test ids whose outcome changed

No test id that exists at both base and head changed outcome. The differences:

- `::tests.test_pokemon`, `::tests.test_pokemon_ai`, `::tests.test_card_fire_debug`, `::tests.test_pokemon_ui`:
  skipped → gone (the module skips are removed; `test_pokemon_ui.py` is deleted).
- 82 new ids, all passed: 55 in `tests.test_pokemon`, 24 in `tests.test_pokemon_ai`, 3 in
  `tests.test_card_fire_debug` (names in `suite_diff.txt`; they replace checks that ran only directly).
- 244 ids moved from `tests.test_pokemon_horizons*` to `tests.test_mtg_pokemon_horizons*`, all passed before and after.
- DIRECT `tests/test_card_fire_debug.py`: exit 1 → 0. At the base the direct run crashed in SCP test 5; the file now
  has no `__main__` block, so a direct run only imports it.
- DIRECT `tests/test_pokemon_ui.py`: exit 0 → missing (deleted).
- DIRECT `tests/test_stress_standard_random.py`: exit 1 → 124 (ran past 600 s). Not touched by this unit; it picks
  an unseeded random seed per run (`random.randrange`, line 317). Rerun twice at the base: exit 1, 1. Twice at
  head: exit 1, 1. Its exit changed between runs of one commit (124 in the suite run, 1 in both reruns), so it is
  flaky and does not count.

Reruns: the 326 tests of the seven owned files passed twice at head (`PYTHONHASHSEED=0`), and the base's Horizons
files gave `244 passed, 4 skipped` twice (the 4 skips are the module skips).

## Strict xfails

None. Every ported check passes at the base and at the head, so no check needed
`@pytest.mark.xfail(strict=True)`. Direct runs at the base: `test_pokemon.py` 160 of 160 checks passed,
`test_pokemon_ai.py` 51 of 51, the Pokémon half of `test_card_fire_debug.py` 13 of 13.

## Not done

- `test_pokemon.py` holds 55 tests, not the brief's "about 71". The brief's number is an estimate; the 160 checks
  group into 55 rules, one test each, and every check is ported except the two listed above.
- No check needed a strict xfail (step 6), because every check passes at the base and at the head.
- Everything else in the brief is done.

## Breaks for other units

- `README.md:39` still tells readers to run `python tests/test_pokemon.py`. That now runs no test (it has no
  `__main__` block); the line should read `pytest tests/test_pokemon.py`. Owner: DC-1 (stale README lines).
- `.claude/commands/new-set.md:302` says "`/card-fire-debug` supports Pokemon and SCP today"; it is Pokémon only.
  Owner: SCP-8 (the SCP lines of `new-set.md`), or whoever next edits that file.
- `docs/yard/research/hyperdraft-lessons.md:15` and its notes say the fire gate covers "Pokemon and SCP"; a research
  record, left as it is.
- Pokémon serves one heuristic adapter for every seat, built from the first AI profile's difficulty
  (`src/server/modes/pkm.py:28-41`; `player_difficulties` is never set). A bot-vs-bot game with different
  difficulties plays both heuristic seats at the first one's level. When the first seat is "ultra" (an LLM agent,
  detached from the engine), the other seat plays the heuristic "ultra" profile. Read, not run. Owner: the unit that
  owns `pkm.py` next (PKM-3).
- `scripts/play/diagnose_card_fire.py` still drives the BRV guild decks (`dimir`, `golgari`), which the Draft door
  does not deal. PKM-9 points `/card-fire-debug` at the ladder's fire census.
