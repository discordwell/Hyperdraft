# PKM-2 report: Pokémon dead backend out, and the game's randomness on the state

Branch `hd-w2/PKM-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd` (code as `hd-bots` `2ecfae5aa`).

## What changed, for whom

- **A player in a live match:** nothing. The server sets no `rng_seed`, so `_get_rng` is unseeded and deals and flips stay random.
- **A caller that sets `game.state.rng_seed`** (the recorder, the ladder, tests): one seed now gives one Pokémon game, whatever else drew from the global `random` and whatever `PYTHONHASHSEED` is. Before, the seed was ignored and the deal followed the global `random`.
- **Callers that seeded only the global `random` to fix a deal:** the Codex referee, `diagnose_card_fire.py`'s Pokémon game (new keyword `seed`), the card-fire probe test and the BRV full-match test now also set `state.rng_seed`, so they stay reproducible. `variant_tournament.py` is HS-3's file this wave (not edited).
- **Gone:** the dead board evaluator and its wrapper, the `choose_tool_target` probe, `PokemonTurnManager.promote_active`, 20 unused names, five run-once scripts, `tests/test_pokemon_spice_loop.py`, two report-script tests, `codex-pokemon-strategy/` and `docs/sets/pkm_brv_spice_v1_validation.md`.

## Commits

- `849faae9a` refactor(pokemon): delete the dead evaluator, tool probe and promote_active
- `e302bca28` chore(pokemon): delete the run-once scripts and their tests
- `9db7bfd31` chore: delete codex-pokemon-strategy and the BRV spice validation record
- `9fa51da74` fix(pokemon): draw shuffles and coin flips from the game state's RNG
- this report

## Files changed (base to `9fa51da74`)

| File | + | − |
|---|---|---|
| `codex-pokemon-strategy/` (6 files, deleted) | 0 | 15,843 |
| `docs/sets/pkm_brv_spice_v1_validation.md` (deleted) | 0 | 282 |
| `scripts/fetch_pokemon_set.py` (deleted) | 0 | 473 |
| `scripts/play/brv_spice_smoke.py` (deleted) | 0 | 125 |
| `scripts/play/pokemon_deck_quality_report.py` (deleted) | 0 | 91 |
| `scripts/play/pokemon_spice_loop.py` (deleted) | 0 | 509 |
| `scripts/stress/stress_test_pokemon.py` (deleted) | 0 | 245 |
| `tests/test_pokemon_spice_loop.py` (deleted) | 0 | 75 |
| `scripts/play/diagnose_card_fire.py` | 7 | 1 |
| `scripts/play/pokemon_codex_match.py` | 1 | 0 |
| `src/ai/pokemon/adapter.py` | 1 | 5 |
| `src/ai/pokemon/scoring.py` | 3 | 89 |
| `src/cards/pokemon/_tool_helpers.py` | 1 | 2 |
| `src/cards/pokemon/sv_starter.py` | 5 | 5 |
| `src/engine/pokemon_combat.py` | 3 | 3 |
| `src/engine/pokemon_status.py` | 4 | 10 |
| `src/engine/pokemon_turn.py` | 8 | 51 |
| `tests/test_beyond_ravnica_full.py` | 1 | 0 |
| `tests/test_card_fire_debug.py` | 5 | 3 |
| `tests/test_pokemon_deck_quality.py` | 0 | 51 |
| `tests/test_pokemon_rng.py` (new) | 239 | 0 |

## The 10 RNG sites, as changed (lines at the base)

| Site | Was | Now |
|---|---|---|
| `src/engine/pokemon_turn.py:90` setup shuffle | `random.shuffle(zone.objects)` | `_get_rng(self.state).shuffle(zone.objects)` |
| `src/engine/pokemon_turn.py:106` first player | `random.choice([0, 1])` | `_get_rng(self.state).choice([0, 1])` |
| `src/engine/pokemon_turn.py:873` mulligan | `random.shuffle(library.objects)` | `_get_rng(self.state).shuffle(library.objects)` |
| `src/engine/pokemon_status.py:158` burn | `random.choice(['heads', 'tails'])` | `_get_rng(state).choice(['heads', 'tails'])` |
| `src/engine/pokemon_status.py:170` sleep | `random.choice(['heads', 'tails'])` | `_get_rng(state).choice(['heads', 'tails'])` |
| `src/engine/pokemon_combat.py:101` confusion | `random.choice(['heads', 'tails'])` | `_get_rng(self.state).choice(['heads', 'tails'])` |
| `src/cards/pokemon/sv_starter.py:190` Nest Ball | `random.shuffle(library.objects)` | `_get_rng(state).shuffle(library.objects)` |
| `src/cards/pokemon/sv_starter.py:316` Ultra Ball | same | same as above |
| `src/cards/pokemon/sv_starter.py:561` Iono | same | same as above |
| `src/cards/pokemon/sv_starter.py:704` Super Rod | same | same as above |

`import random` is gone from all four files. The engine modules import `from .turn_state import _get_rng`; `sv_starter.py` imports `from src.engine.turn_state import _get_rng`.

## Proofs

Commands run from the worktree root with `PYTHONPATH=.`.

**Step 0 (base).** `python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py` → `168 passed, 7 xfailed in 3.44s`.

**1. Regression tests fail at the base and pass at the head.** With everything committed:

```
git diff 9db7bfd31..HEAD -- src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_status.py src/cards/pokemon/sv_starter.py | git apply -R
python3 -m pytest -q -p no:cacheprovider tests/test_pokemon_rng.py
E           AssertionError: seed 1: row 0 differs: ["setup", [["PKM_MULLIGAN", {"player": "#1", "mulligan_number": 1}, null], ["PKM_SETUP", {"first_player": "#2", ...
E       AssertionError: seeds 1 and 2 dealt one game
E           AssertionError: burn          (assert {'heads'} == {'heads', 'tails'})
E       AssertionError: draw from _get_rng(state), not the global random: src/engine/pokemon_turn.py:14, src/engine/pokemon_combat.py:16, src/engine/pokemon_status.py:17, src/cards/pokemon/sv_starter.py:10
FAILED tests/test_pokemon_rng.py::test_a_seeded_game_does_not_follow_the_global_random
FAILED tests/test_pokemon_rng.py::test_another_seed_deals_another_game - Asse...
FAILED tests/test_pokemon_rng.py::test_status_flips_follow_the_state_seed - A...
FAILED tests/test_pokemon_rng.py::test_pokemon_rules_never_import_random - As...
4 failed in 2.19s
git checkout -- <the four files>; git status --short   → (empty)
python3 -m pytest -q -p no:cacheprovider tests/test_pokemon_rng.py
4 passed in 3.34s
```

**Step 4c, the codex test before its caller moved** (engine change alone, `tests/test_pokemon_codex_playtest.py`):

```
>       assert left_actions == right_actions
E         At index 0 diff: ('svs:fire', 'a000', 'Attach Fire Energy to Growlithe') != ('svs:water', 'a000', 'Attach Water Energy to Pidgey')
FAILED tests/test_pokemon_codex_playtest.py::test_pokemon_codex_fallback_match_is_deterministic
1 failed, 4 passed in 0.62s
```

After the four callers set `state.rng_seed`, it passes (inside proof 2). `tests/test_card_fire_debug.py` ran 12 times at the head: `3 passed` each time.

**Step 4d.** `tests/test_pokemon_rng.py` five times: `4 passed` in each run (2.72 s, 2.72 s, 2.80 s, 2.93 s, 2.92 s). An extra scratch check: seeds 5 and 6 each gave one transcript under (hash 1, global 1), (2, 2) and (3, 9) (`e6597360b45b` ×3, 24 rows; `e610f5fccf71` ×3, 28 rows), and two unseeded runs gave two different games (`de34bb45bcf1`, `9851c13bdd93`). No game depended on id values or set order, so no `uuid4` seeding was needed.

**2. Pokémon tests, three runs at the head.**

```
python3 -m pytest -q -p no:cacheprovider tests/test_pokemon*.py tests/test_card_fire_debug.py tests/test_beyond_ravnica_full.py tests/test_trace_markers.py
167 passed, 7 xfailed in 6.35s
167 passed, 7 xfailed in 5.31s
167 passed, 7 xfailed in 5.06s
```

167 = 168 − 5 deleted + 4 new. The second group (`tests/test_match_replay.py tests/test_non_mtg_mode_health.py tests/test_beyond_ravnica.py tests/test_beyond_ravnica_depth.py tests/test_brv_gap_v3.py tests/test_brv_spice_v1.py tests/test_brv_spice_v2.py tests/test_ultra_telemetry.py tests/test_phase4_routes.py tests/test_auto_repair.py tests/test_deckbuilder_multigame.py`):

```
174 passed, 7 xfailed in 5.48s
174 passed, 7 xfailed in 5.55s
174 passed, 7 xfailed in 5.41s
```

The brief's prototype figure was `210 passed, 14 xfailed`. The base has the same 174 passed and 7 xfailed for these eleven files (counted from the coordinator's `base.xml`; per file: 16, 6, 6+7xf, 15, 12, 14, 25, 32, 23, 15, 10), so the prototype counted a different set. No test varied between runs.

**3. No caller left.**

```
git grep -n -e _evaluate_board -e choose_tool_target -e promote_active -- src/ai/pokemon src/engine src/cards/pokemon scripts tests .claude
(no output, exit 1)
git grep -n -e pokemon_spice_loop -e brv_spice_smoke -e pokemon_deck_quality_report -e stress_test_pokemon -e fetch_pokemon_set -e codex-pokemon-strategy -e compare_pokemon_strategies -e pkm_brv_spice_v1_validation -- .claude .codex scripts prompts src frontend/src tests Makefile deploy.sh Dockerfile
deploy.sh:142:  --exclude='codex-pokemon-strategy/scratch/' \
git grep ... HEAD -- .codex   (sparse checkout hides .codex)
(no output)
git ls-files codex-pokemon-strategy
(no output)
```

The second grep prints one line the brief did not list: `deploy.sh:142`, an rsync `--exclude` pattern for the deleted folder's scratch subfolder. It is the same kind of line as `.dockerignore:77`: no tool reads it as a path. It still keeps an ignored scratch folder out of a working-tree deploy (see Round 2). `deploy.sh` is not this unit's file and §4.3 names no owner for it, so it stays (see "Not done"). Hits outside the grep's places: `README.md:50` (`stress_test_pokemon.py`), `.gitignore:39-48`, `.dockerignore:77`, `CLAUDE.md:37` (`codex-pokemon-strategy` in the sparse list), and the dated docs under `docs/draft-door/` (`PLAN.md`, `dead-code.md`, `games/hearthstone.md`, `games/pokemon.md`, `wave-1/reports/T1a.md`, `wave-2/PKM-2.md`, `wave-2/T2.md`).

**4. No global random in the Pokémon rules.** `grep -n "random" src/engine/pokemon_*.py src/cards/pokemon/sv_starter.py` at the head: no output (exit 1). At the base (`git show 8ced7db79:<file> | grep -n random`): the 4 imports and the 10 sites listed in the table above (`pokemon_combat.py:16,101`, `pokemon_status.py:17,158,170`, `pokemon_turn.py:14,90,106,873`, `sv_starter.py:10,190,316,561,704`).

**5. Lint.** `ruff check --isolated --select F src/ai/pokemon/scoring.py src/ai/pokemon/adapter.py src/engine/pokemon_turn.py src/engine/pokemon_combat.py src/engine/pokemon_status.py src/cards/pokemon/sv_starter.py` → `All checks passed!` (20 findings at the base, the same list as the brief's). Deleting `_evaluate_board` orphaned no more names: `PokemonEnergySystem` is still used at `scoring.py` `_score_energy_target` and `_estimate_damage`. Removing the unused local `energy_system` in `_score_attacker` drops a side-effect-free constructor call (`PokemonEnergySystem.__init__` only stores `state`).

**6. Imports.** `python3 -c "import src.server.main"` → exit 0. `python3 scripts/play/diagnose_card_fire.py --help` → exit 0.

**7. The recording.**

- Two head recordings: `python3 -m tests.server.snapshot_recorder pokemon --out <scratch>/pokemon_head_1.json`, then `_2.json`: `cmp` finds them byte-identical.
- Against the fixture (`load_fixture("pokemon")`, `first_difference`): fixture 96 snapshots, head 64. First difference: `.snapshots[0].state.players.#3.hand_size: 6 != 7`, at the first snapshot because the deal now comes from `state.rng_seed`.
- Counterfactual: with the step-4 diff of the four engine files reversed (`git apply -R`, as in proof 1), the recording has 96 snapshots and `first_difference` against the committed fixture is `None`. The files were then restored (`git status` clean). So the RNG move is the only cause of the change.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]` passed at the step-3 commit `9db7bfd31` (`1 passed in 3.87s`). No recording was committed.

**8. suite_diff.** Run at `9fa51da74` with the coordinator's `run_suite.py` into `after.xml` and `after_direct.txt` (`254 failed, 12705 passed, 205 skipped, 149 xfailed in 181.10s`; the base had `253 failed, 12707 passed, 205 skipped, 149 xfailed`). Then `suite_diff.py base.xml after.xml --deleted tests/test_pokemon_spice_loop.py --direct base_direct.txt after_direct.txt`:

```
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[pokemon]: passed -> failure
MISSING  tests.test_pokemon_deck_quality::test_pokemon_deck_quality_report_can_focus_one_deck (was passed)
MISSING  tests.test_pokemon_deck_quality::test_pokemon_deck_quality_report_writes_json_artifact (was passed)
NEW      tests.test_pokemon_rng::test_a_seeded_game_does_not_follow_the_global_random: passed
NEW      tests.test_pokemon_rng::test_another_seed_deals_another_game: passed
NEW      tests.test_pokemon_rng::test_pokemon_rules_never_import_random: passed
NEW      tests.test_pokemon_rng::test_status_flips_follow_the_state_seed: passed
13314 base ids, 13313 after, 7 differences
```

These are exactly the differences the brief allows. No direct-run exit code changed (`diff base_direct.txt after_direct.txt` is empty; `tests/test_pokemon.py 0`, `tests/test_pokemon_ai.py 0`). Reruns: at the base checkout (`hd-bots` at `8ced7db79`), the recording test and the two deleted ids gave `3 passed` twice. At the head, the recording test failed twice with `pokemon: snapshot 0 (decision, human viewer) differs at .state.players.#3.hand_size: 6 != 7`, and the four new tests passed twice. No id was flaky.

## Tests deleted

- `tests/test_pokemon_spice_loop.py` (whole file, 3 ids: it tested only the deleted loop).
- `tests/test_pokemon_deck_quality.py::test_pokemon_deck_quality_report_writes_json_artifact`
- `tests/test_pokemon_deck_quality.py::test_pokemon_deck_quality_report_can_focus_one_deck` (both ran the deleted report script).

## Outcomes changed

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]`: passed → failed, on purpose (commit `9fa51da74`). The recorder sets `state.rng_seed`, and the deal now comes from it rather than from the global `random`, so the recorded game differs from snapshot 0 (proof 7). The wave's integration re-records it on the merged head with `python3 -m tests.server.snapshot_recorder pokemon --write`. This unit commits no recording.
- `tests/test_pokemon_rng.py`: four new tests, all passing.
- No test from proof 2 varied between runs, so no test needed a seed beyond the four caller moves.

## Not done

- Proof 3's second grep is not empty: `deploy.sh:142` still names `codex-pokemon-strategy/scratch/` in an rsync exclude. The brief's list of known references missed it, `deploy.sh` is not a file this unit owns, and no unit owns it this wave. The line should stay for now (Round 2), so the proof's expected output needs this line added to its list of known pattern hits.
- `scripts/play/variant_tournament.py` (`_pkm_run_one`) still needs `game.state.rng_seed = random.getrandbits(64)`: HS-3 adds it this wave, as the brief says.

## Breaks for others

- `README.md:50` names the deleted `scripts/stress/stress_test_pokemon.py` (T2).
- `.gitignore:39-48` keeps patterns for the deleted `codex-pokemon-strategy/` (T2). Keep `:47` (`codex-pokemon-strategy/scratch/`) while any checkout holds that folder. Once this branch deletes the nested `.gitignore`, `:47` is the only rule that keeps the folder ignored (Round 3).
- `.dockerignore:77` names `codex-pokemon-strategy/scratch` (no owner named).
- `deploy.sh:142` excludes `codex-pokemon-strategy/scratch/` (no owner named). Keep it while any checkout holds that ignored folder (Round 2).
- `CLAUDE.md:37` lists `codex-pokemon-strategy` in its sparse-checkout command (the coordinating session).
- `scripts/beyond/wet_test/multi_seed.py` and `round_robin.py` seed only the global `random`, which no longer fixes a Pokémon deal (BRV, ask 6; left untouched).
- `tests/fixtures/client_state/pokemon.json.gz` must be re-recorded on the merged head (the wave's integration; SRV-2 changes it too).
- `tests/test_pokemon_deck_quality.py:71` imports `FIRE_ENERGY` and does not use it (ruff F401). It was there at the base, in a test this unit does not own (PKM-10's deck files).

## Round 2

The verifier's round-1 report had one finding that blocks and two notes. No code changed in this round. The only change is this report.

### Finding 1 (blocks): proof 3b prints `deploy.sh:142`

Reproduced at `b72672fea`:

```
git grep -n -e pokemon_spice_loop -e brv_spice_smoke -e pokemon_deck_quality_report -e stress_test_pokemon -e fetch_pokemon_set -e codex-pokemon-strategy -e compare_pokemon_strategies -e pkm_brv_spice_v1_validation -- .claude .codex scripts prompts src frontend/src tests Makefile deploy.sh Dockerfile
deploy.sh:142:  --exclude='codex-pokemon-strategy/scratch/' \
(exit 0)
```

What was done: nothing in `deploy.sh`, and the folder stays deleted. Reasons:

- **This unit cannot clear the grep.** The grep matches the string in `deploy.sh`, which was already there at the base. If the folder came back, the line would still match, proof 3c (`git ls-files codex-pokemon-strategy` is empty) would fail, and step 3 would be undone. Only an edit to `deploy.sh` clears the grep. No wave-2 brief owns `deploy.sh`, and none of the 25 `hd-w2/*` branches changes it (`git diff --name-only 8ced7db79...<branch> -- deploy.sh` is empty for each).
- **The line still does work, so deleting it would be a regression.** The default deploy (`DEPLOY_REF=origin/main`) ships a `git archive`, which never contains ignored files, so the line does nothing there. A working-tree deploy (`DEPLOY_REF=""`, the hotfix path in `deploy.sh`) rsyncs the local checkout. A main checkout on this machine still holds the ignored `codex-pokemon-strategy/scratch/` (15 files, 1.8 MB). Merging this branch leaves those files on disk, because git does not delete ignored files. An rsync dry run with `deploy.sh`'s own exclude list, on a fixture tree that has `codex-pokemon-strategy/scratch/run.json`, shows the difference:

  ```
  == with deploy.sh:142 (as now)
  codex-pokemon-strategy/
  src/
  src/x.py
  == without deploy.sh:142
  codex-pokemon-strategy/
  codex-pokemon-strategy/scratch/
  codex-pokemon-strategy/scratch/run.json
  src/
  src/x.py
  ```

  Without the line, a working-tree deploy would copy the scratch files to the server. `.dockerignore:77` is the same kind of line, and the brief already treats it as a pattern to report.

Fix needed outside this unit: the coordinator amends proof 3b so that `deploy.sh:142` joins the known pattern hits (`.gitignore:39-48`, `.dockerignore:77`, `CLAUDE.md:37`). This is the verifier's second option. Removing `deploy.sh:142` and `.dockerignore:77` together is safe only once no checkout holds the scratch folder. The round-1 text above that called the line dead has been corrected.

### Finding 2 (note): unused `FIRE_ENERGY` import in `tests/test_pokemon_deck_quality.py`

Left alone. It was unused at the base, so it is not one of "the imports they alone used" that this unit owns in that file (PKM-10 owns the deck tests).

### Finding 3 (note): "Not done" reasons confirmed

No action needed. `variant_tournament.py` is HS-3's. `scripts/beyond/wet_test/{multi_seed,round_robin}.py` are BRV (ask 6).

### Proofs rerun at the head (`b72672fea`; code is the same as `9fa51da74`)

| Proof | Result |
|---|---|
| 1 | Step-4 engine diff reversed: `4 failed in 1.78s` (seed 1 row 0 differs; seeds 1 and 2 dealt one game; burn; the import guard lists the four files). Files restored, `git status` clean. Head: `4 passed in 2.82s` |
| 2 | Pokémon set: `167 passed, 7 xfailed` three times. The eleven other files: `174 passed, 7 xfailed` three times |
| 3 | 3a: no output (exit 1). 3b: only `deploy.sh:142` (Finding 1); the same in the `HEAD` tree. 3c: no output |
| 4 | `grep -n random src/engine/pokemon_*.py src/cards/pokemon/sv_starter.py`: no output (exit 1). At the base: the 4 imports and 10 sites |
| 5 | `All checks passed!` |
| 6 | `import src.server.main` exit 0; `diagnose_card_fire.py --help` exit 0 |
| 7 | Two head recordings are byte-identical. Fixture 96 snapshots, head 64. First difference: `.snapshots[0].state.players.#3.hand_size: 6 != 7`. Counterfactual (four engine files reversed): 96 snapshots, `first_difference` None. Files restored |
| 8 | `suite_diff.py` on the coordinator's `base.xml` and this unit's `after.xml` (made at `9fa51da74`; only this report changed since): the same 7 allowed differences; direct files equal. The differing ids rerun: base checkout `3 passed` twice; head: the recording test fails twice with `hand_size: 6 != 7`, and the four new tests pass twice. The recording test at the step-3 state (whole step-4 commit reversed): `1 passed` |
| 4c | Only the codex caller line reversed: `FAILED test_pokemon_codex_fallback_match_is_deterministic`, `1 failed, 4 passed`. Restored: `5 passed` |
| 4d | `tests/test_pokemon_rng.py` five times: `4 passed` each. `tests/test_card_fire_debug.py` twelve times: `3 passed` each |

## Round 3

The round-2 verifier passed every proof except one. That finding blocks the unit, and the verifier wrote that the branch needs no change. Two notes came with it. No code changed in this round. The only change is this report.

### Finding 1 (blocks): proof 3b prints `deploy.sh:142`

Reproduced at `80848b303`:

```
git grep -n -e pokemon_spice_loop -e brv_spice_smoke -e pokemon_deck_quality_report -e stress_test_pokemon -e fetch_pokemon_set -e codex-pokemon-strategy -e compare_pokemon_strategies -e pkm_brv_spice_v1_validation -- .claude .codex scripts prompts src frontend/src tests Makefile deploy.sh Dockerfile
deploy.sh:142:  --exclude='codex-pokemon-strategy/scratch/' \
(exit 0; the HEAD tree prints the same line)
git grep -n codex-pokemon-strategy 8ced7db79 -- deploy.sh
8ced7db79:deploy.sh:142:  --exclude='codex-pokemon-strategy/scratch/' \
git diff --stat 8ced7db79..HEAD -- deploy.sh
(no output)
```

The mismatch is real, but the fault is in the brief's expected output, not in the branch. It cannot be fixed inside this unit's files, so nothing was changed:

- `deploy.sh` is not in "Files you own", and no wave-2 brief owns it. The only way to clear the grep is to edit `deploy.sh`. Deleting the line, or rewriting it so the string no longer matches, would be a change outside scope made only to quiet a check.
- The line still does work. `DEPLOY_REF=""` rsyncs the live working tree (`deploy.sh:88-92`, `:121-123`), and rsync does not read `.gitignore`. The owner's main checkout still holds `codex-pokemon-strategy/scratch/`: `ls .../codex-pokemon-strategy/scratch | wc -l` prints `15`. There, `git check-ignore -v` names the nested `codex-pokemon-strategy/.gitignore:3`, which this branch deletes. After a merge, `.gitignore:47` still ignores the folder (`git check-ignore -v --no-index codex-pokemon-strategy/scratch/run.json` here prints `.gitignore:47`). So git leaves the files on disk, and only `deploy.sh:142` keeps them out of a working-tree deploy (the round-2 rsync dry run shows this).

What has to happen: the coordinator adds `deploy.sh:142` to proof 3b's known pattern hits, beside `.gitignore:39-48`, `.dockerignore:77` and `CLAUDE.md:37`, and accepts the branch as it is. Delete `deploy.sh:142` and `.dockerignore:77` together, and only once no checkout holds the scratch folder.

### Finding 2 (note): unused `FIRE_ENERGY` import in `tests/test_pokemon_deck_quality.py`

Left alone, as in round 2. It was unused at the base. PKM-10 owns the deck tests.

### Finding 3 (note): `.gitignore:39-48` and the scratch folder

Added to "Breaks for others" below. If T2 drops `.gitignore:47` (`codex-pokemon-strategy/scratch/`), the scratch folder in a main checkout becomes untracked rather than ignored, because this branch deletes the nested `.gitignore` that also ignores it. Its files would then show in `git status` and could be committed by `git add -A`. `deploy.sh:142` and `.dockerignore:77` would still keep it out of a deploy.

### Proofs rerun at the head (`80848b303`; code is the same as `9fa51da74`)

`git diff --name-only 9fa51da74..HEAD` lists only this report, so the whole suite was not run again.

| Proof | Result |
|---|---|
| 1 | Step-4 engine diff reversed: `4 failed in 1.83s` (seed 1 row 0 differs; seeds 1 and 2 dealt one game; burn; the import guard lists the four files). Files restored, `git status` clean. Head: `4 passed in 3.09s` |
| 2 | Pokémon set: `167 passed, 7 xfailed` three times. The eleven other files: `174 passed, 7 xfailed` three times |
| 3 | 3a: no output (exit 1). 3b: only `deploy.sh:142` (Finding 1); the `HEAD` grep of `.codex`: no output. 3c: `0` files |
| 4 | `grep -n random src/engine/pokemon_*.py src/cards/pokemon/sv_starter.py`: no output (exit 1) |
| 5 | `All checks passed!` |
| 6 | `import src.server.main` exit 0; `diagnose_card_fire.py --help` exit 0 |
| 7 | Two head recordings are byte-identical (`cmp`). Fixture 96 snapshots, head 64. First difference: `.snapshots[0].state.players.#3.hand_size: 6 != 7`. Counterfactual (four engine files reversed): 96 snapshots, `first_difference` None. Files restored, `git status` clean |
| 8 | `suite_diff.py` on the coordinator's `base.xml` and this unit's `after.xml` (made at `9fa51da74`): the same 7 allowed differences, `13314 base ids, 13313 after`. The two direct files are equal. Reruns: base checkout (`hd-bots` at `8ced7db79`) `3 passed` twice; head: the recording test fails twice with `hand_size: 6 != 7`, and the four new tests pass twice. Recording test with the whole step-4 commit reversed: `1 passed in 3.86s` |
| 4c | Only the codex caller line reversed: `FAILED test_pokemon_codex_fallback_match_is_deterministic`, `1 failed, 4 passed`. Restored: `5 passed` |
| 4d | `tests/test_pokemon_rng.py` five times: `4 passed` each. `tests/test_card_fire_debug.py` twelve times: `3 passed` each |
