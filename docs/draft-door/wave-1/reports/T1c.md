# T1c report: Yu-Gi-Oh, Beyond Ravnica and Beyond Kamigawa gates into pytest; demo scripts out of tests

Branch `hd-w1/T1c`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Suite run at `14144341cc3fbeb5ae00db37b494a07dacd21dde` (the last code commit); this report is the only later commit.

## What changed for a caller

- `pytest` on the six gate files collects and runs 127 tests. At the base it skipped each file at module level (6 skips, 0 tests).
- Every check that fails at the base is `xfail(strict=True)` with its reason (14, all in the two Beyond Ravnica files).
- `tests/` no longer holds the five MTG demo and stress scripts. They are in `scripts/stress/` without the `test_` prefix.
- `tests/test_ai_pain_points.py` and `tests/test_netdecks.py` are deleted.

## Commits

1. `3d6bffe909248a1bd950dd54b41704c3a526be04` test(ygo,brv): run the YGO regression and BRV Izzet gates under pytest
2. `7305ba7792f1b9314efff7d60f5b6e2903bd7e82` test(brv,bk): run the BRV and BK full-set smoke gates under pytest
3. `573a3abcbd8a8c13367410c18ce2279064f6f532` test(bk): run the 42 Beyond Kamigawa PendingChoice and revive tests under pytest
4. `14144341cc3fbeb5ae00db37b494a07dacd21dde` chore(tests): move the MTG demo and stress scripts to scripts/stress, delete two non-tests
5. this report

## Files changed (added / removed lines, base to code head)

| File | + | − |
|---|---|---|
| `tests/test_ygo_lord_atk_swings.py` | 192 | 294 |
| `tests/test_ygo_recovery_fixes.py` | 53 | 77 |
| `tests/test_beyond_ravnica.py` | 178 | 213 |
| `tests/test_beyond_ravnica_full.py` | 49 | 87 |
| `tests/test_beyond_kamigawa.py` | 67 | 264 |
| `tests/test_beyond_kamigawa_full.py` | 47 | 98 |
| `tests/test_ai_game.py` → `scripts/stress/ai_game.py` | 1 | 1 |
| `tests/test_ai_games.py` → `scripts/stress/ai_games.py` | 0 | 0 |
| `tests/test_decks_direct.py` → `scripts/stress/decks_direct.py` | 0 | 0 |
| `tests/test_stress_netdecks_random.py` → `scripts/stress/stress_netdecks_random.py` | 2 | 2 |
| `tests/test_stress_standard_random.py` → `scripts/stress/stress_standard_random.py` | 5 | 5 |
| `tests/test_ai_pain_points.py` (deleted) | 0 | 404 |
| `tests/test_netdecks.py` (deleted) | 0 | 620 |
| `docs/draft-door/wave-1/reports/T1c.md` (this report) | new | 0 |

## How the conversion was done

- `check(name, condition, detail)` now asserts, with the name and detail as the message. Every check line is kept.
- Each "Test N" block of module-level code became a test function. A loop over guilds, archetypes, Honden names or cards became a `parametrize`. Where one block held checks that pass and checks that fail, it was split so each test either passes or strict-xfails, so no passing check hides behind an xfail.
- A check that only counted crashes ("N games ran without crashing") is now the test itself: an exception fails it with its traceback.
- `test_beyond_kamigawa.py`: the 42 existing test functions called a `check()` that only counted, and the module called each one at import. The calls, the section prints and the summary are gone; its scattered imports are one block; the duplicate `_stock_library` and the `_make_edict_state` helper (the same as `_new_test_game` but for one reset to `None`) are folded away.
- Each file keeps `if __name__ == "__main__": raise SystemExit(pytest.main([__file__, "-q"]))`, so a direct run still runs the checks and its exit code is true.

## Counts per file (head)

| File | Tests | Pass | Strict xfail |
|---|---|---|---|
| `tests/test_ygo_lord_atk_swings.py` | 10 | 10 | 0 |
| `tests/test_ygo_recovery_fixes.py` | 3 | 3 | 0 |
| `tests/test_beyond_ravnica.py` | 13 | 6 | 7 |
| `tests/test_beyond_ravnica_full.py` | 32 | 25 | 7 |
| `tests/test_beyond_kamigawa.py` | 47 | 47 | 0 |
| `tests/test_beyond_kamigawa_full.py` | 22 | 22 | 0 |
| total | 127 | 113 | 14 |

At the base, run as scripts, the same files printed: lord 25 pass / 0 fail, recovery 9/0, BRV 18/7, BRV full 27/7, BK 164/0, BK full 40/0. The 14 failing checks are the 14 xfails.

## Each xfail and its reason

`tests/test_beyond_ravnica.py`:

- `test_synapse_spark_grows_hand`, `test_firemind_research_draws_two`, `test_basic_pokemon_attack_draws[goblin_electromancer]`, `test_basic_pokemon_attack_draws[mercurial_mageling]`, `test_niv_mizzets_tower_both_players_draw[p1]`, `[p2]`: stale check. The card's draw helper returns a `DRAW` event for the pipeline to apply, and the check calls `effect_fn` / `resolve` without the pipeline. Probe (`probes/brv_draw_probe.py`): emitting the returned events through `game.pipeline` grows the hand, Synapse Spark 0 → 1 and Niv-Mizzet's Tower 0 → 1 for each player. The cards work; the checks are stale.
- `test_firemind_research_discards_two_energy`: stale check. `525d590bc` changed the attack to "Draw 2 cards. Discard 1 Energy from this Pokemon." and the code to discard 1; the check still expects 2.

`tests/test_beyond_ravnica_full.py`:

- `test_guild_registry_has_15_cards[azorius|dimir|golgari|izzet|orzhov]` and `[simic]`, `test_aggregate_registry_has_150_cards`: stale check. `d9a49eb47` set 15 cards per guild and 150 in all; later passes grew six guilds (azorius 18, dimir 18, golgari 16, izzet 16, orzhov 17, simic 16; 161 in all). The other four guilds still hold 15 and pass.

The sets stay untouched (PLAN §6 asks 5 and 6), so these stay xfail. A strict xfail fails the run when its check starts passing, which forces the marker off.

## Proofs

### 1. The six files are collected (head) and were skipped (base)

```
$ cd hd-w1/T1c && PYTHONPATH=. python3 -m pytest -p no:cacheprovider --collect-only -q <six files>
  47 tests/test_beyond_kamigawa.py
  22 tests/test_beyond_kamigawa_full.py
  13 tests/test_beyond_ravnica.py
  32 tests/test_beyond_ravnica_full.py
  10 tests/test_ygo_lord_atk_swings.py
   3 tests/test_ygo_recovery_fixes.py
127 tests collected in 1.45s

$ cd hd-bots && PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -rs <six files>
SKIPPED [1] tests/test_ygo_lord_atk_swings.py:35: Run directly: `python tests/test_ygo_lord_atk_swings.py`
... (one per file)
6 skipped in 1.07s
```

### 2. They pass or strict-xfail with a reason (head)

```
$ PYTHONPATH=. PYTHONHASHSEED=0 python3 -m pytest -p no:cacheprovider -q -rxX <six files>
XFAIL tests/test_beyond_ravnica.py::test_synapse_spark_grows_hand - stale check: the card returns a DRAW event ...
... (14 XFAIL lines, reasons above)
113 passed, 14 xfailed in 2.88s
```

### 3. The checks now fail a test when the code breaks

A pytest plugin (`probes/plant_plugin.py`) plants a fault before collection:

```
$ PLANT=floor PYTHONPATH=.:probes python3 -m pytest -p plant_plugin -q tests/test_ygo_recovery_fixes.py
FAILED tests/test_ygo_recovery_fixes.py::test_get_ygo_atk_floors_at_zero - As...
1 failed, 2 passed in 0.86s
$ PLANT=brainstorm PYTHONPATH=.:probes python3 -m pytest -p plant_plugin -q tests/test_beyond_kamigawa.py
FAILED tests/test_beyond_kamigawa.py::test_brainstorm_human_emits_choice_after_draw
FAILED tests/test_beyond_kamigawa.py::test_brainstorm_empty_library_still_works
FAILED tests/test_beyond_kamigawa.py::test_brainstorm_ai_uses_heuristic_last_2
3 failed, 44 passed in 1.36s
```

### 4. Each moved script starts (10 s cap; `probes/smoke.py`), the same as at the base

```
head: scripts/stress/<name>.py                     base: tests/test_<name>.py
ai_game.py --help                                   exit=0 0.5s | same
ai_game.py --turns 1                                exit=0 0.6s | *** DRAW ***          same
ai_games.py  (no arguments; it takes none)          exit=1 0.6s | AttributeError: 'GameObject' object has no attribute 'damage_marked'   same at base
decks_direct.py --help                              exit=0 0.2s | same
decks_direct.py --list                              exit=0 0.2s | same
decks_direct.py --games 1                           exit=0 1.5s | Results: ... Draws=1   same
stress_netdecks_random.py --help                    exit=0 0.5s | same
stress_netdecks_random.py --games 1 --turns 2 --seed 1   exit=0 0.6s | OK   same
stress_standard_random.py --help                    exit=0 0.5s | same
stress_standard_random.py --games 1 --turns 2 --seed 1   exit=0 0.8s | OK   same
```

`ai_game.py` and `stress_standard_random.py` found the repo root one folder above their file; now two. Shown: the moved `stress_standard_random._repo_root()` is the worktree root and `_load_netdeck_card_names()` reads 247 names, as at the base (247).

### 5. No caller of the moved or deleted paths

```
$ git grep -n -I -E "test_ai_pain_points|ai_pain_points|test_netdecks|test_ai_games?\.py|test_ai_games?\b|test_decks_direct|test_stress_netdecks_random|test_stress_standard_random" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src
exit 1 (1 = no match)
```

The whole tree names them only in `docs/draft-door/` (the plan and its notes).

### 6. suite_diff

Run at `14144341cc3fbeb5ae00db37b494a07dacd21dde` with the coordinator's `run_suite.py` and `suite_diff.py`.

```
base:  253 failed, 12141 passed, 24 skipped, 53 warnings in 170.14s
after: 253 failed, 12254 passed, 18 skipped, 14 xfailed, 53 warnings in 205.12s

$ python3 suite_diff.py base.xml after.xml --deleted tests/test_ai_pain_points.py tests/test_netdecks.py --direct base_direct.txt after_direct.txt
MISSING  ::tests.test_beyond_kamigawa (was skipped)          (and the other five module skips)
DIRECT   tests/test_ai_game.py: exit 0 -> missing
DIRECT   tests/test_ai_games.py: exit 1 -> missing
DIRECT   tests/test_ai_pain_points.py: exit 0 -> missing
DIRECT   tests/test_beyond_ravnica.py: exit 1 -> 0
DIRECT   tests/test_beyond_ravnica_full.py: exit 1 -> 0
DIRECT   tests/test_decks_direct.py: exit 0 -> missing
DIRECT   tests/test_netdecks.py: exit 1 -> missing
DIRECT   tests/test_stress_netdecks_random.py: exit 0 -> missing
DIRECT   tests/test_stress_standard_random.py: exit 1 -> missing
NEW      127 ids, all in the six gate files: 113 passed, 14 skipped (junit writes an xfail as skipped)
12418 base ids, 12539 after, 142 differences
```

Every difference is one the brief expects: 127 new ids from the six files, their 6 module skips gone, and the 7 moved or deleted files absent from the direct list. No existing test changed outcome. The two Beyond Ravnica direct runs now exit 0 because their failing checks are strict xfails.

Flakiness reruns: the six files twice at head gave `113 passed, 14 xfailed` both times; twice at the base gave `6 skipped` both times. No flaky id.

## Test ids deleted

- `::tests.test_beyond_kamigawa`, `::tests.test_beyond_kamigawa_full`, `::tests.test_beyond_ravnica`, `::tests.test_beyond_ravnica_full`, `::tests.test_ygo_lord_atk_swings`, `::tests.test_ygo_recovery_fixes`: the six module-level skips, replaced by the 127 ids above.
- `tests/test_ai_pain_points.py`, `tests/test_netdecks.py`, and the five moved files had no pytest ids at the base (0 collected).

## Outcomes changed

- No test id present at the base changed outcome.
- The six module-skip ids left (listed under "Test ids deleted").
- Direct runs: `tests/test_beyond_ravnica.py` and `tests/test_beyond_ravnica_full.py` exit 1 → 0. At the base the script counted 7 failing checks each and exited 1; now a direct run calls pytest, those 14 checks are strict xfails with the reasons above, and pytest exits 0.

## Not done

Nothing the brief asked is left undone.

## Breaks met that belong elsewhere

- `scripts/stress/ai_games.py` crashes on its first combat at the base and at head: `obj.damage_marked` (the engine field is `damage_taken`). Moved as is; the plan names no owner.
- The 14 Beyond Ravnica xfails are stale checks, not card bugs (above). Owner call 6 keeps the set untouched; revisit after PKM-10.
