# DC-1 report

Goal: delete the checked-in generated reports and the one-off scripts that wrote them, correct the doc lines that state false things about the tree, keep the deletion proof tool in the repo, and add a test that fails when a skill, launcher or the spectator names a repo path that does not exist.

Branch `hd-w1/DC-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## Commits

1. `a56802913` chore(cleanup): delete checked-in generated audit reports and outputs
2. `19c281525` chore(scripts): delete the 18 one-off audit, briefing and wet-test scripts
3. `ecc58e881` chore(scripts): delete two one-off MTG card-wiring scripts
4. `635efbcbe` feat(safety): keep the deletion proof tool in the repo
5. `cf75cfbd5` docs: correct lines that state false things about the tree
6. `469f12ab4` test(tools): fail when a skill, launcher or the spectator names a missing path
7. this report

## Files changed

84 files against the base, +252 −46,995 (before this report).

| Path | + | − |
|---|---:|---:|
| `.phase1_reports/`, `.phase2_reports/`, `.trigger_empty_reports/`, `.missing_reports/`, `.orphan_reports/` (54 files) | 0 | 11,826 |
| `tests/fixtures/fan_set_card_text_snapshot.json` | 0 | 29,614 |
| `artifacts/cats_llm_tournament.json` | 0 | 1,762 |
| 18 D1 scripts: `scripts/{aggregate_missing_reports 100, aggregate_orphan_reports 109, classify_mtg_orphans 252, find_missing_interceptors 184, wire_trivial_orphans 104, analyze_noop_cards 125, build_noop_cleanup_worksheet 228, build_trigger_empty_briefings 126, strip_gratuitous_setups 83, build_phase1_briefings 116, build_phase3_briefings 107, build_phase4_briefings 154, resolve_additive_conflicts 65, snapshot_fan_set_text 300, smoke_hs_secret_fix 151, audit_scp_orphan_triggers 121}.py`, `scripts/play/round9_wet_test.py` 348, `scripts/play/round10a_wet_test.py` 213 | 0 | 2,886 |
| `scripts/build_cardsrealm_extra_context.py` | 0 | 216 |
| `scripts/gen_ecl_interceptor_tests.py` | 0 | 681 |
| `ARCHITECTURE.md` | 7 | 7 |
| `README.md` | 1 | 1 |
| `AGENTS.md` | 1 | 1 |
| `.claude/commands/test-interceptors.md` | 1 | 1 |
| `scripts/safety/suite_diff.py` (new) | 63 | 0 |
| `scripts/safety/direct_run_files.txt` (new) | 26 | 0 |
| `tests/test_tool_paths.py` (new) | 141 | 0 |
| `tests/fixtures/tool_paths_baseline.txt` (new) | 12 | 0 |

## What changed for a caller

- The 54 report JSONs, the fan-set snapshot, the Cats LLM tournament output and 20 scripts are gone. Nothing named them: see proof 1.
- `ARCHITECTURE.md` says ten games (each with a server mode in `src/server/modes/`), that tests run under pytest with the direct-run files listed in `scripts/safety/direct_run_files.txt`, that the pipeline is the package `src/engine/pipeline/` (17 files, 4,320 lines), and that `yugioh_chain.py`, `yugioh_summon.py` and `yugioh_spells.py` are not used by the played game.
- README, AGENTS and `/test-interceptors` name `tests/test_fae_but_mid.py` in place of the missing `tests/test_lorwyn.py`.
- `scripts/safety/suite_diff.py` and `scripts/safety/direct_run_files.txt` are in the repo.
- `PYTHONPATH=. pytest tests/test_tool_paths.py` fails when a tracked command or skill under `.claude/`, a tracked file under `.codex/`, a `scripts/*.sh` launcher or `src/server/spectator.py` names a repo path that is missing and not in `tests/fixtures/tool_paths_baseline.txt`, or when a mode in the spectator's `SUPPORTED_GAME_MODES` has no `prompts/ultra_ai/<mode>.md`.

## Proofs

All at `469f12ab4`, the last code commit. Scratch paths are shortened to `$S` = the run's `scratchpad/hd`.

1. **Nothing calls a deleted path** (passed). `scriptcensus.py` rerun at the base found no caller for any of the 20 scripts (each `callers: []`). After the deletions:
   ```
   for b in <the 20 script stems> .phase1_reports .phase2_reports .trigger_empty_reports .missing_reports .orphan_reports fan_set_card_text_snapshot; do
     git grep -l -F "$b" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src; done
   deleted names searched: 26; files naming them in .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src: 0
   ```
   `artifacts/cats_llm_tournament.json` is named only as the `--output` default of `scripts/play/cats_llm_tournament.py:262`, which writes it (and CATS-2 deletes that script). No test reads any deleted file (`git grep -E "fixtures/|_reports/|artifacts/cats" -- tests` finds only `test_tool_paths.py`).
2. **suite_diff: no difference beyond the new ids** (passed).
   ```
   python3 $S/base/run_suite.py <worktree> $S/w1/DC-1 after   ->  pytest exit 1 / direct files 26
   253 failed, 12144 passed, 24 skipped, 53 warnings in 187.35s   (base: 253 failed, 12141 passed, 24 skipped)
   python3 $S/base/suite_diff.py $S/base/base.xml $S/w1/DC-1/after.xml --deleted --direct $S/base/base_direct.txt $S/w1/DC-1/after_direct.txt
   NEW      tests.test_tool_paths::test_a_planted_missing_script_fails: passed
   NEW      tests.test_tool_paths::test_a_spectator_mode_without_its_prompt_fails: passed
   NEW      tests.test_tool_paths::test_every_path_a_tool_names_exists: passed
   12418 base ids, 12421 after, 3 differences
   ```
   The three differences are the new `test_tool_paths` ids, the only ones the brief allows. `after_direct.txt` is identical to `base_direct.txt` (`diff` prints nothing). The new ids passed twice more at the head (`3 passed in 1.32s`, `3 passed in 1.43s`); they do not exist at the base.
3. **`tests/test_tool_paths.py` passes, and its check fails on both planted faults** (passed).
   ```
   PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_tool_paths.py
   3 passed in 1.65s
   ```
   Two of the three tests are the brief's fault proofs: a temporary copy of `.claude/commands/test-interceptors.md` with an appended `scripts/play/no_such_script.py` yields exactly `['scripts/play/no_such_script.py .claude/commands/test-interceptors.md']`, and an existence check that hides `prompts/ultra_ai/mtg.md` yields exactly `['prompts/ultra_ai/mtg.md src/server/spectator.py']`. A scratch probe (`$S/w1/DC-1/probe_tool_paths.py`, not committed) also drove the committed `test_every_path_a_tool_names_exists` itself into failure both ways, with the planted reference in a temporary copy of `ultra-loop.md`:
   ```
   E         Left contains one more item: 'prompts/ultra_ai/mtg.md src/server/spectator.py'
   E         Left contains one more item: 'scripts/play/no_such_script.py .claude/commands/ultra-loop.md'
   2 failed in 1.80s
   ```
4. **The repo copy of `suite_diff.py` no longer excuses a sibling file's ids** (passed). On a crafted pair of JUnit files where `tests.test_pokemon_ai::test_b` disappears:
   ```
   scratch copy: python3 suite_diff.py base.xml after.xml --deleted tests/test_pokemon.py   ->  0 differences, exit 0
   repo copy:    python3 scripts/safety/suite_diff.py base.xml after.xml --deleted tests/test_pokemon.py
   MISSING  tests.test_pokemon_ai::test_b (was passed)
   3 base ids, 1 after, 1 differences   (exit 1)
   ```
   With both files deleted it reports 0 differences; a self-compare of the real `base.xml` gives `12418 base ids, 12418 after, 0 differences`.
5. **The server imports** (passed). `PYTHONPATH=. python3 -c "import src.server.main"` exits 0.
6. **The baseline is the set missing at `c86569bdf`** (passed). The test's functions run over `c86569bdf`'s objects report 10 missing lines; the head reports 9, the same minus the fixed `/test-interceptors` line (see Baseline).

## Tests deleted

None.

## Test ids whose outcome changed

None of the 12,418 base ids changed. Three ids are new, all passing: `tests.test_tool_paths::test_every_path_a_tool_names_exists`, `::test_a_planted_missing_script_fails` and `::test_a_spectator_mode_without_its_prompt_fails`. No flaky id was seen.

## Not done, and choices beyond the brief

- Done in full: every item of the brief's Change list. Nothing is left undone.
- `ARCHITECTURE.md` lines beyond the four the brief names: `:13` and `:17` still pointed at `src/engine/pipeline.py` and `pipeline.py:56`, which contradicted the corrected `:129`; they now point at `pipeline/core.py` and `pipeline/core.py:52`. `:91` said `yugioh_summon.py` and `yugioh_spells.py` handle summons and spells; it now says the turn manager's `_do_*` methods do, which matches the corrected `:93`. Same file, same facts.
- `scripts/safety/suite_diff.py` is not a byte copy. Its usage text writes to `<out>/` instead of `/tmp`, and `--deleted` now excuses only ids whose class is the deleted module or a class in it. The scratch copy matched by bare string prefix, so `--deleted tests/test_pokemon.py` also excused every missing id of `tests/test_pokemon_ai.py` (shown in proof 4). The final suite_diff below used the coordinator's scratch copy, as the run prescribed; the fix matters only for units that delete a test file whose name prefixes another's.
- The baseline does not fail on stale lines (a listed path that now exists or is no longer named). A strict ratchet would turn every other unit's fix of a skill line into a failure in a file it does not own. The header asks that a fixed line be deleted.
- The suite ran at `469f12ab4` (`after.head`); the only commit after it is this report, which touches no code or tool file.
- No regression test was added for a bug: the unit fixes no game behavior. The `test_lorwyn` doc lines and the `suite_diff.py` prefix match are small fixes; the first is now guarded by `test_tool_paths.py` for tool files, the second is shown in proof 4.

## Breaks for other units

- SCP-1 deletes `frontend/public/scp_art_manifest.json`, which `.codex/skills/card-art-director/SKILL.md` names. Once both land, `tests/test_tool_paths.py` fails with `frontend/public/scp_art_manifest.json .codex/skills/card-art-director/SKILL.md`. SCP-1's own grep rule (`.codex/` hit) should stop that deletion or repoint the skill.
- `.gitignore:79` still names `scripts/build_cardsrealm_extra_context.py` in a comment ("regeneratable via ..."); `.gitignore` is outside DC-1's files and outside the grep rule. No unit named.
- The baseline's nine lines are broken tool lines for their owners: `scripts/ci_quick.sh` names four missing engine files (T2 owns the fix); `.claude/commands/new-set.md` names the missing `scripts/new_set/_adapters/scp_tournament_adapter.py` (SCP-8 per PLAN §2.6); `.claude/skills/spice-pass.md` names the missing `tests/test_star_wars_spice.py` (spice-pass row of PLAN §2.6: MC-12, MTG-13, HS-14); `.codex/skills/implement-mtg-cards/SKILL.md` still names `tests/test_lorwyn.py`, and `.codex/skills/card-art-director/SKILL.md` names `scripts/art/scp_art_manifest.py` and `scripts/split_manifest.py` (the latter is relative to the skill's folder; no unit named for either skill).

## Baseline

9 lines, each the path and the one file that names it. Every path is named by a single file; the counts below are how many times that file names it.

| Missing path | Named by | Times |
|---|---|---:|
| `scripts/split_manifest.py` | `.codex/skills/card-art-director/SKILL.md` | 2 |
| `scripts/new_set/_adapters/scp_tournament_adapter.py` | `.claude/commands/new-set.md` | 1 |
| `tests/test_star_wars_spice.py` | `.claude/skills/spice-pass.md` | 1 |
| `tests/test_lorwyn.py` | `.codex/skills/implement-mtg-cards/SKILL.md` | 1 |
| `src/engine/state.py` | `scripts/ci_quick.sh` | 1 |

The other four: `src/engine/events.py`, `src/engine/interceptors.py` and `src/engine/interceptor_helpers.py` (all `scripts/ci_quick.sh`), and `scripts/art/scp_art_manifest.py` (`.codex/skills/card-art-director/SKILL.md`).

The same scan over `c86569bdf`'s objects (texts from `git show`, existence from `git ls-tree`) finds 10 missing: these 9 plus `tests/test_lorwyn.py .claude/commands/test-interceptors.md`, which commit 5 fixed. The base `7fdc571e` differs from `c86569bdf` only under `docs/draft-door/`.
