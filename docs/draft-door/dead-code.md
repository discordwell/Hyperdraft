# Dead and bad code: census

Base: `hd-bots` at `c86569bdf` (origin/main, 2026-12-12). Measured by the small scripts listed under "Evidence scripts"; no test suite or tournament was run. YARD (`docs/yard/`, `yard/`, `art-runs/yard-*`) is the Roguelike door's own record and is left out.

## The tree, for scale

| Area | Files | Text lines | Size |
|---|---:|---:|---:|
| `src/` | 377 | 474,977 | 18.4 MB |
| `tests/` | 493 | 338,795 | 12.4 MB |
| `scripts/` | 136 | 43,537 | 1.6 MB |
| `docs/` (no YARD) | 284 | 31,660 | 31.3 MB |
| `prompts/` | 15 | 1,469 | 0.1 MB |
| `frontend/` | 1,522 | 78,693 | 407.7 MB |
| everything else outside YARD | 1,556 | 45,384 | 7.2 MB |
| **all outside YARD** | | **1,014,515** | **478.7 MB** |

405 MB of `frontend/` is 149 Clankers card PNGs in `frontend/public/clankers-art/`, about 3 MB each and not in Git LFS (`.gitattributes` tracks only `assets/card_art/**`, `frontend/public/scp-art/**` and YARD art). They are served, so they stay. Whether to move them to LFS or shrink them is a separate decision, not a deletion.

## Families

Safety levels: **certain** means nothing in the tree uses it; deleting it needs only the suite-unchanged proof below. **Likely** means nothing calls it, but a person may still want it, or it carries tool or test fallout. **Needs a test first** means the played code path needs a test before the copy goes. **Owner call** means the evidence shows it is unused or wrong, and the choice between fixing it and deleting it belongs to the owner.

### A. Generated output checked in

| What | Files | Lines / size | Evidence | Safety |
|---|---:|---:|---|---|
| Audit reports at the repo root: `.phase1_reports/`, `.phase2_reports/`, `.trigger_empty_reports/`, `.missing_reports/`, `.orphan_reports/` | 54 | 11,816 / 0.6 MB | JSON files written by the one-off scripts in D1. Their only readers are those scripts (`scripts/aggregate_*_reports.py`). | certain |
| `tests/fixtures/fan_set_card_text_snapshot.json` | 1 | about 31,000 / 0.8 MB | Only `scripts/snapshot_fan_set_text.py` reads it, and nothing calls that script. No test reads it. | certain |
| `artifacts/cats_llm_tournament.json` | 1 | 63 KB | Output of `scripts/play/cats_llm_tournament.py`. | certain |
| Rulebook PDFs and their page images: `docs/rulebooks/*.pdf`, `docs/rulebooks/assets/`, `docs/cats_rulebook.pdf` | 159 | 27.8 MB binary | Output of the `/rulebook` skill. Nothing in `src/server` or `frontend/src` names "rulebook", so players never see them. The planned per-game wiki replaces them. | likely, once the wiki ships (wave 8) |
| `codex-pokemon-strategy/` | 6 | 15,843 / 0.39 MB | One research run from 2026-05-02 (368 KB of results JSON). Only `.gitignore`, `.dockerignore`, `deploy.sh` and the sparse list in CLAUDE.md mention it. | likely (copy `strategy_notes.md` into `docs/strategy/pokemon.md` first) |
| `__pycache__`, `.pyc` | 0 | 0 | `git ls-files \| grep -c __pycache__` returns 0. | n/a |

### B. Code the game never runs

| What | Files | Lines | Evidence | Safety |
|---|---:|---:|---|---|
| A second Cats engine: `src/engine/cats_turn.py` (`CatsTurnManager`) and `src/engine/cats_combat.py` (`CatsTrickManager`, plus its own copies of `sleek_rule`, `fluffy_rule`, `scrappy_rule` and `sneaky_rule` at `cats_combat.py:398-535`) | 2 | 2,490 | Nothing in `src` imports either file (import graph). The played game is `src/engine/cats.py`, driven by `src/server/modes/cats.py:43-44`, which has its own rules at `cats.py:126-200`. `CatsModeAdapter` (`cats.py:1253`) never builds a turn manager. `cats_turn.py:36-38` describes itself as guarded "while Agents 1 and 2 are still in flight". `tests/test_cats_smoke.py` and `tests/test_cats_first_set.py` exercise this unplayed copy. | needs a test first |
| Unplayed Yu-Gi-Oh managers: `yugioh_summon.py`, `yugioh_spells.py`, `yugioh_chain.py` | 3 | 1,061 | No server module imports them. `yugioh_turn.py` does summons and spells inline (`_do_normal_summon` at :444, `_do_activate_spell` at :653), and nothing builds a chain. Tests only: `test_yugioh_summons.py` and `test_yugioh_chain.py` (856 lines, these copies alone), plus `test_yugioh_cards.py` and `test_yugioh_interceptors.py`, which also use `YugiohSpellTrapManager`. | needs a test first |
| Yu-Gi-Oh inline attack fallback `_inline_resolve_attack` | 1 | 120 | `yugioh_turn.py:895-1014` runs only when `combat_manager` is unset (`:888-891`), but `game.py:133` always sets it. | needs a test first |
| Beyond Kamigawa (a Yu-Gi-Oh set): `src/cards/yugioh/beyond/` | 12 | 10,728 | No module in `src/server`, `src/engine`, `src/ai` or `frontend/src` names "kamigawa". It is reached only from 6 scripts and 8 tests. `test_beyond_kamigawa.py` skips itself under pytest. With its tests and scripts the set is 22 files and 14,899 lines. | owner call (wire it into the Yu-Gi-Oh draft or delete it) |
| Modules reached only by scripts: `src/ai/clankers_llm_adapter.py`, `src/ai/research/`, `src/cards/clankers/CLAN/candidate_decks.py` | 5 | 1,410 | Import graph: no importer in `src`. | likely |
| Package re-exports used only by scripts or tests: `src/ai/benchmark.py`, `benchmark_scenarios.py`, `strategy_pass.py`; `src/engine/mode_metrics.py`, `variant_metrics.py` | 5 | 816 | The server "reaches" them only through `src/ai/__init__.py:15-18` and `src/engine/__init__.py`. Their exported names are used only by `scripts/play/*` and tests. | likely |
| Depth metric `src/depth/` and its reports | 12 | 3,142 | Scripts and tests only. Card code was written to score well on it: 229 comments in `src/cards/custom/*` such as "fresh decision=1 fingerprint distinct from Smoker (OPC slice-3)" (`star_wars.py:8261`). `/new-set` and `spice-pass` call its scripts, so those skills change with it. | owner call |

### C. Functions and classes nothing names

`deadsyms.py` scans `src` for module-level functions, classes and methods whose identifier appears nowhere else in `src`, `tests`, `scripts`, `frontend/src`, `prompts`, `.claude`, `.codex` or `data`. It skips dunders, decorated definitions, `test_*` names, and methods whose name exists on another class (protocol overrides). Rows below exclude files already counted whole in section B.

| What | Defs | Lines | Evidence | Safety |
|---|---:|---:|---|---|
| Unreferenced, all of `src` | 511 | 7,409 | `deadsyms.json`. Split: custom MTG sets 3,718, real MTG sets 2,813, `ai` 408, `engine` 248, `cards` (other) 110, `server` 92, `decks` 20. | certain once the import check passes (wave 2) |
| … old-style resolvers `_x_execute(choice, selected, state)` | 80 of 222 | about 2,100 | Pairs like `foundations.py:3651 _negate_execute`, where `negate_resolve` at `:3682` replaced it (the "Phase 5b" migration). | certain |
| … `_OLD` setups in Harry Potter | 52 | about 880 | `harry_potter.py:1479`, `:1513` and others. Each sits beside its live `_hpw_s23_*_setup`. | certain |
| Used only by tests or only by scripts | 48 | 1,089 | `deadsyms.json`, status "only tests" or "only scripts". | likely |

### D. Scripts

| What | Files | Lines | Evidence | Safety |
|---|---:|---:|---|---|
| One-off audit, briefing and round scripts. D1 lists `aggregate_missing_reports`, `aggregate_orphan_reports`, `classify_mtg_orphans`, `find_missing_interceptors`, `wire_trivial_orphans`, `analyze_noop_cards`, `build_noop_cleanup_worksheet`, `build_trigger_empty_briefings`, `strip_gratuitous_setups`, `build_phase{1,3,4}_briefings`, `resolve_additive_conflicts`, `snapshot_fan_set_text`, `smoke_hs_secret_fix`, `audit_scp_orphan_triggers`, `play/round9_wet_test` and `play/round10a_wet_test` | 18 | 2,886 | No caller in code, skills, the Makefile, `deploy.sh` or the Dockerfile (`scriptcensus.py`). Last commits run from 2026-04-20 to 2026-05-28. | certain |
| Other scripts with no caller: X1 in `families.json`, which covers `wet/wet_test_ygo_hard`, `play/depths_wet_test`, `play/meta_tournament`, `gen_ecl_interceptor_tests`, `play/stormrift_*` and others | 23 | 6,780 | Same census. | likely |
| `find_useless_stubs.py` and `strict_noop_audit.py` | 2 | 552 | Each calls only the other, plus `tests/test_phase5b_fdn_sweep.py`. | likely, together with that test |
| **Keep despite having no caller:** `scripts/new_set/art_chatgpt_{js,runner,server}.py`, `scripts/art/chatgpt_browser_download.py`, `fetch_*`, `upload_card_art.py`, `refresh_container_oauth.sh` | — | — | The owner's standing word: reuse the art helpers and never rewrite them. Others are operations tools. | keep |
| `scripts/ci_quick.sh:62-66` escalation list | 1 | 5 lines wrong | It names `src/engine/state.py`, `events.py`, `interceptors.py`, `interceptor_helpers.py` and `requirements.txt`, and none of them exist. It misses `src/engine/types.py` and `src/cards/interceptor_helpers.py`, the 12,199-line helper behind every MTG card. A change to that helper therefore never escalates to the full suite. | certain (fix, not delete) |

### E. Card code that does nothing or does something else

`cardcensus.py` follows each card's function arguments (`setup_interceptors`, `resolve`, `battlecry`, …) through the module's own helpers. The counts below cover module-level card definitions only.

| What | Cards | Lines | Evidence | Safety |
|---|---:|---:|---|---|
| Setups with an empty body, or interceptors whose every effect function is `return []` or `pass` | 598: real MTG 514, custom MTG 79, Depths 3, Finance 1, Yu-Gi-Oh 1 | 3,792 lines of setup functions | Across all card files, 607 nested effect functions and 175 top-level functions are empty: `etb_effect` 210, `effect_fn` 142, `attack_effect` 68. CLAUDE.md:168 still claims "~736 … ~604 bare stubs", and `engine_gaps.md:9-17` already says those figures were inflated. | likely (delete the no-op scaffolding; the printed text stays unimplemented, and the MTG note lists those cards) |
| slice-N helper families `_<set>_s<N>_*`: `aot_s19`, `dbz_s14`, `dms_s12`, `hpw_s23`, `jjk_s18`, `mvl_s15`, `nrt_s10`, `spmc_s13`, `swr_s11`, `tmh_s17` | 286 cards use them (`hpw` 142, `jjk` 73, `dms` 38, `aot` 15, `swr` 12, `spmc` 6) | 236 defs, 3,363 lines (`hpw_s23` alone is 198 defs and 3,020 lines) | 4 of the 10 families (`dbz`, `mvl`, `nrt`, `tmh`) have no users left. | owner call (they sit in the custom sets) |
| Code emits SCRY or SURVEIL although the card's text names neither | 283: `demon_slayer` 101, `penultimate_avatar` 90, `man_of_pider` 45, `attack_on_titan` 19, `temporal_horizons` 8, the rest in real MTG sets | — | Example: Sunlight Protection's text (`demon_slayer.py:2790`) says "gains indestructible … lifelink", but its resolver (`:1725-1727`) does "scry 1 + gain 3 + each opp -1". Bloomburrow's Star Charter (`bloomburrow.py:2306-2313`) is "simplified to scry 4". This is a lower bound: the helpers also emit `LIFE_CHANGE` and mill, and some card texts were rewritten to match the stub. 183 test calls lock the pulses in (`info_type=EventType.SCRY/SURVEIL`: `test_jjk_spice.py` 109, `test_dms_spice.py` 40, `test_tlac_spice.py` 34). | owner call for the 272 custom-set cards; needs a test first for the 11 real-MTG cards |
| The custom MTG fan sets as a whole: `src/cards/custom/`, 19 sets | 4,894 definitions | 137,462 src plus about 46,000 test lines | The server reaches them only through `src/cards/set_registry.py:33` (Gatherer, deckbuilder). They are not in `ALL_CARDS` (`src/cards/__init__.py`), which every match route loads. They hold every slice-N family, 272 of the 283 mismatches and 79 no-ops. | owner call |

### F. Tests

| What | Files / tests | Lines | Evidence | Safety |
|---|---:|---:|---|---|
| Test files pytest runs nothing from. 10 skip themselves (`pytest.skip(..., allow_module_level=True)`, for example `tests/test_pokemon.py:19-21`). 15 hold no `test_*` function: they are `__main__` harnesses that `sys.exit`, among them `test_clan_interceptors.py` (1,669 lines), `test_clan_text_drift.py`, `test_blb_interceptors.py`, `test_dsk_interceptors.py`, `test_otj_interceptors.py`, `test_pokemon_ai.py`, `test_ai_games.py`. `test_ai_pain_points.py` is a print script that runs at import. | 26 files | 13,718 | `testcensus.py`, written to `scratchpad/hd/dead-code/direct_run_files.txt`. `scripts/ci_quick.sh pokemon` runs `pytest tests/test_pokemon*.py`, which executes none of the 71 tests in `test_pokemon.py`. There is no `conftest.py` in the tree. | needs a test first (turn them into pytest; some will fail) |
| Test functions that cannot fail | 269 of 11,213 (2.4%) | 6,658 | 165 have no check at all, for example `test_lord_of_the_rings.py:141-165`, which prints "PASSED" and asserts nothing. 70 assert only `True`, `callable` or `hasattr`, for example `hearthstone/unhappy/test_hs_unhappy79.py:451` (`assert True  # Swap happened to some minion`). 30 `return False` on failure, which pytest ignores, for example `test_hearthstone_fatigue.py:60-67`. 4 only import. Helpers in the same file that assert or raise count as checks. | likely (fix or delete each) |
| `__main__` runner blocks and run-all helpers in files pytest already collects | 305 files | 7,132 | `mainblocks.py`. They duplicate what pytest does. | likely |
| Helper functions copied verbatim between test files | 162 groups, 803 copies | 7,465 beyond one copy each | Mostly `tests/hearthstone/unhappy/`: `cast_spell` ×39, `new_hs_game` ×37, `play_from_hand` ×35, `make_obj` ×28 (`testhelperdups.py`). That folder holds 127 numbered files and 105,883 lines, 31% of `tests/`. | likely (move them into a conftest) |
| Tests of the unplayed copies in B | 4 files | 1,447 | `test_cats_smoke.py`, `test_cats_first_set.py`, `test_yugioh_cards.py`, `test_yugioh_interceptors.py`. | needs a test first |

### G. Copied code (rewrite, not delete)

`dupfinder.py` hashes 8-line windows of normalized code and compares function bodies with every identifier and constant renamed. `familydups.py` repeats the window check inside each per-game family, with identifiers renamed.

| Family | Measure | Worst copies |
|---|---|---|
| Server game modes, `src/server/modes/*.py` | 31.2% of 2,446 code lines are renamed clones at window 10, 36.8% at window 6 | `run_game_loop` copied 5 times (`finance.py:76`, `hs.py:55`, `mc.py:42`, `pkm.py:57`, `ygo.py:60`; 32 lines each; the copies differ only in comments). `get_human_action` ×4 (26 lines) plus ×2 (`pkm.py:105`, `ygo.py:103`, 51 lines). `pkm.py`↔`ygo.py` share 90 identical lines. |
| Turn managers, `engine/*_turn.py` | 6.5% of 6,282 at window 10, 17.5% at window 6 | `depths_turn`↔`finance_turn` (`_call_ai`, 39 lines); `_emit_turn_start`/`_emit_turn_end` ×4 in `hearthstone_turn` and `pokemon_turn`. |
| AI adapters, `ai/*_adapter.py` | 4.2% at window 10, 7.1% at window 6 | `cats_llm_adapter`↔`clankers_llm_adapter` (`complete`, `complete_json`); `cats_adapter._card_value` ×2. |
| MTG AI strategies, `ai/strategies/` | 19.4% exact | `aggro`/`control`/`midrange` share 71-76 lines pairwise. |
| LLM providers, `ai/llm/` | 28.9% exact | `api_provider`↔`ollama_provider` share 85 lines; `_defaults_from_schema` ×3; `_parse_json_response` ×2. |
| Engine helpers | — | `priority.py:1692-1800`, 7 alternative-cost getters with the same body; `priority.py:3254-3479`, `_on_*` ×6; `queries.py:92-170` `get_types`/`get_subtypes`/`get_supertypes`/`get_colors` ×4; `cats.py:356`↔`clankers.py:213` `_dispatch_interceptors`. |
| Card code, all sets | 1,217 renamed-function groups, 4,744 functions, 42,997 lines beyond one copy | `avatar_tla.py`: 146 setups of the same 7-line shape. `demon_slayer.py`: 47 effects. `attack_on_titan.py` resolvers ×27, ×25, ×18. `aetherdrift.py`: `_execute` ×29 and `_resolve` ×19. The Beyond Ravnica `*_cluestone_effect` ×9, 33 lines each. The constants differ, so turning these into data saves less than 43k (guess: about half). |

The task's guess that the same turn loop, combat or adapter was copied ten times does not hold. The engines are mostly separate code: combat managers share 1.8% at window 10. The heavy copying is in the server modes, the card files and the test helpers.

### H. Documents that describe things that no longer exist

| What | Lines | Evidence | Safety |
|---|---:|---|---|
| The client's `?` rules sheet for SCP, `frontend/src/data/rulesSheets/scp.md` | short | It describes the retired game ("File 7 Archives … Breach hits 12, Ethics Debt hits 8, or Secrecy reaches 0"). `RulesSheet.tsx:32` renders it to players. The current game is Foundation against Insurgency (`docs/design/scp_rules.md`). | certain (rewrite; wiki seat) |
| `prompts/ultra_ai/scp.md` | 324 | The same retired game ("SCP Containment TCG … completing Archives or satisfying a mandate"). `scripts/launch_ultra_agent.sh:31` feeds it to the LLM pilot. | certain (rewrite) |
| Retired-SCP leftovers: `docs/sets/foundations_beyond*.{md,txt}`, `art-runs/mnr/`, `frontend/public/scp-art/` (1,100 LFS pointers in 9 old-set folders), `frontend/public/scp_art_manifest.json`, `assets/card_art/scp/foundations_beyond/` | 1,414 files, 24,292 lines, 1.5 MB | The manifest lists 802 cards, but the game has 54. Probe: `src/server/services/game_registry.py:277-282` resolves an existing art file for 1 of the 54 current SCP cards. The SCP board (`frontend/src/components/game/SCPBoard.tsx`) draws no art. | likely (owner call if the art is to be reused) |
| `ARCHITECTURE.md` | 145 | It says "four-mode" (:7), but there are 10 games. It says `pipeline.py` "is 3,200+ lines in one module" (:129), but it is now the 17-file package `src/engine/pipeline/`. It calls `yugioh_chain.py` "deliberate" (:93), but the game never imports it. It says tests "Run directly … non-MTG suites do not use pytest" (:39), but 462 of 488 test files hold pytest tests and CI is `pytest -q`. | certain (edit) |
| `CLAUDE.md:168` stub figures; README and AGENTS name `tests/test_lorwyn.py` | — | The figures are superseded (see E), and `tests/test_lorwyn.py` does not exist. | certain (edit) |
| `HYPERDRAFT_STRICT` in `/test-interceptors`, `/new-set` and `/ng-plus` | — | The skills promise "Run under HYPERDRAFT_STRICT=1 so swallowed card-side errors surface". No module in `src` reads that variable. Only `HYPERDRAFT_STRICT_STACK` exists (`stack.py:524`, `:630`). The pipeline's trigger swallow (`pipeline/core.py:357-361`: print and continue) has no switch. | certain (add the switch; see I) |
| January design drafts: `docs/hyperdraft-architecture.md`, `docs/mtg-rules-engine-spec.md`, `docs/arena-architecture-plan.md` | 3,411 | Dated 2026-01-25. `arena-architecture-plan.md` names `src/ai/mcts.py`, `src/components/...` and `src/pages/...`, none of which exist. | likely |
| Other docs naming missing paths | 18 of 101 checked docs (9,429 lines); 7 have half or more of their paths gone | `doccensus.json`. | likely, per doc |

### I. Bad patterns to rewrite (not deletions)

| What | Count | Evidence |
|---|---|---|
| Broad `except Exception`/bare `except` that swallows the error (body only `pass`, `continue`, a constant return or a debug log) | 391 of 512 broad handlers: engine 208, cards 91, ai 43, server 35, pipeline 12 | `swallow.py`. This is how breaks stay invisible. The first one to fix is `pipeline/core.py:357-361`. |
| Scaffolding from parallel agents: "Agent N", "in flight", "has shipped", "not yet wired", `_HAS_*` flags | 108 marker lines in 24 files, outside the two dead Cats files. Up to 838 lines of guarded-import helpers and import try-blocks (an upper bound, since some are real optional dependencies). | `depths_turn.py` (31 markers), `depths_combat.py` (13), `clankers_turn.py` (12), `cats_adapter.py` (8), `finance.py:37-50` (`_HAS_FINANCE_COMBAT`, `_HAS_FINANCE_TURN`, probing modules that exist). |

### Keep: looks dead but is not

- `src/cards/*/style.py` (5 files, 1,236 lines). Nothing imports them, but `scripts/new_set/art_harness.py:124-127` loads them with `--style <module>`. `src/cards/pip30/` is the art style for a different project, PIP//30 (`art_harness.py:37-52`). It could move out of Hyperdraft's card tree.
- `src/engine/{mtg,hearthstone,pokemon,yugioh}_legal_actions.py` (2,087 lines). Today only scripts and tests reach them, but they enumerate legal moves, which is the base the new bots need.
- `src/cards/finance/fina/*`, the Depths and Minecraft sub-sets, and the `pipeline/handlers/*` modules. They are reached through a package `__init__` that uses them, so a re-export heuristic flags them wrongly.
- `prompts/ultra_ai/*.md` (except `scp.md`, which is stale). The LLM-pilot launchers load them by mode name.

## Evidence scripts

All are in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/dead-code/`. Each takes the repo path, and each writes its `.json` and `.txt` output next to itself.

| Script | Measures |
|---|---|
| `importgraph.py` | AST import graph of `src`, `scripts` and `tests`, with relative imports, function-level imports and string-literal module names. Classes each `src` module as server-reachable, scripts only, tests only or nothing. |
| `reexport.py` | Modules the server reaches only through a package `__init__`. Noisy; used only to find the five modules in B. |
| `deadsyms.py` | Unreferenced functions, classes and methods (rules in section C). |
| `cardcensus.py` (`--top` for module-level cards), `emptyfuncs.py`, `partial.py` | Bare stubs, registered no-ops, SCRY/SURVEIL text mismatches, slice-N families and their users; lines of no-op setups. |
| `dupfinder.py`, `familydups.py` | Exact 8-line window clones, renamed function clones, and renamed clone share per game family. |
| `testcensus.py`, `testhelperdups.py`, `testdups.py`, `mainblocks.py` | What pytest collects; tests that cannot fail; copied test helpers and test bodies; runner boilerplate. |
| `scriptcensus.py` | Callers of each script across code, skills and deploy files; last commit; one-off names. |
| `doccensus.py` | Paths and modules named in docs that are absent at HEAD. |
| `swallow.py`, `scaffold.py` | Silent broad excepts; parallel-agent scaffolding. |
| `shrink.py` with `families.json` | Files, lines and bytes per whole-file family, read from HEAD (works outside the sparse checkout). |
| `suite_diff.py` with `direct_run_files.txt` | The proof tool for each wave (below). |

One probe imported `src.cards.scp` to resolve the 54 SCP cards' art URLs (about 2 s of CPU).

## Order of deletion

**Proof for every wave.** At the wave's base, run `PYTHONPATH=. pytest -q -p no:cacheprovider --junitxml=base.xml`. Run each file in `direct_run_files.txt` directly and record its exit code. Run `python -c "import src.server.main"`, and, if `frontend/` changes, `cd frontend && npm run build`. After the wave, repeat everything and run `python suite_diff.py base.xml after.xml --deleted <deleted test files> --direct base_direct.txt after_direct.txt`. A wave passes only with 0 differences: every surviving test id keeps its outcome, no new ids appear, and every direct-run exit code is unchanged. Each wave is one commit per family, so a failing commit is easy to find.

1. **Wave 1, generated output and the one-off scripts that wrote it (certain).** Families A1 to A3 and D1, and the `ci_quick.sh` path list fix. Size: 74 files, about 46,000 lines, 1.6 MB. Also edit the stale docs in H that need no new content: `ARCHITECTURE.md`, `CLAUDE.md:168`, README/AGENTS `test_lorwyn`.
2. **Wave 2, unreferenced symbols (certain).** 511 definitions, 7,409 lines. Do card sets first, one commit per set file, then `engine`, `ai`, `server` and `decks`. This includes the 52 `_OLD` setups and 80 dead `_execute` resolvers. Extra proof: `python -c "import src.cards, src.cards.custom, src.cards.hearthstone, src.cards.pokemon, src.cards.yugioh"`.
3. **Wave 3, unplayed engine copies (needs a test first).** First, write tests that drive the played path for everything the four tests in F check through the copies: `cats.play_card_to_trick`/`resolve_trick`/`claim_pile`, and `YugiohTurnManager._do_*` with `YugiohCombatManager`. Confirm they pass at base. Then delete `cats_turn.py`, `cats_combat.py`, `yugioh_summon.py`, `yugioh_spells.py`, `yugioh_chain.py`, `test_yugioh_summons.py`, `test_yugioh_chain.py`, and the parts of the 4 test files that used the copies, plus `yugioh_turn.py:884-1014`'s fallback. Size: about 3,700 src lines and 856 or more test lines.
4. **Wave 4, scaffolding from parallel agents (needs a test first).** Before editing, record one seeded headless game per touched engine (Depths, Clankers, Finance, Cats AI) and its event log. Replace the guarded imports and `_HAS_*` flags with plain imports, and delete the fallbacks. The event logs must match byte for byte. Size: up to 838 lines.
5. **Wave 5, scripts with no caller and the modules only they use (likely).** X1 (23 files, 6,780 lines), the `find_useless_stubs`/`strict_noop_audit` pair with `test_phase5b_fdn_sweep.py`, S1 (1,410 lines), the five re-export-only modules in B (about 800 lines, with their `__init__` lines), `codex-pokemon-strategy/` after copying its notes, and the January drafts.
6. **Wave 6, no-op card interceptors (likely).** Delete the 598 no-op setups (3,792 lines) and drop `setup_interceptors=` from those cards. A test that asserted a no-op is "wired" flips. Delete each such test in the same commit and list it. The cards go on the per-game note as printed text not yet implemented.
7. **Wave 7, make the suite honest (changes the suite on purpose, after the deletions so the signals do not mix).** Turn the 26 direct-run files into pytest by dropping the module skips and wrapping each `_ALL_TESTS` list in `parametrize`. Fix or delete the 269 tests that cannot fail. Remove the 7,132 lines of runner boilerplate. Move the Hearthstone helpers into `tests/hearthstone/conftest.py` (−7,465). Every new failure is a defect report for the owning game seat, not a reason to roll back.
8. **Wave 8, owner calls.**
   - (a) Custom MTG fan sets: keep them and fix the 286 slice-N cards and 272 mismatches, or retire them with their tests (about 179,000 lines after removing overlap with waves 2 and 6). `src/depth/` and the 183 pinned slice test calls go either way. The skills that run them change in the same wave.
   - (b) Beyond Kamigawa: wire it into the Yu-Gi-Oh draft or delete it (14,899 lines).
   - (c) Retired SCP art: delete it, or keep the art for new cards (24,292 lines, 1,414 files). The rewrite of the SCP rules sheet and prompt is certain and belongs to the wiki seat.
   - (d) Rulebook PDFs: delete them once the wiki ships (27.8 MB).
9. **Wave 9, consolidation rewrites (after the bots land).** Give the server modes one `run_game_loop` and one `get_human_action` on the `ModeAdapter` base. Merge the LLM provider copies. Delete the old MTG strategies when the bot replaces them, following migrate-callers-then-delete. Make swallowed errors raise under a real strict switch, starting at `pipeline/core.py:357`.

## What the tree would shrink by

| Scope | Lines | Share of the 1,014,515 text lines outside YARD | Bytes |
|---|---:|---:|---:|
| Certain (waves 1 to 3: A1 to A3, D1, C unreferenced, B unplayed copies and their two tests) | about 58,000 | 5.7% | 1.6 MB |
| Plus likely (waves 4 to 7: scaffolding, no-op setups, no-caller scripts and modules, re-exports, research folder, January drafts, cannot-fail tests, runner boilerplate, copied test helpers, test-only symbols) | about 56,000 more | 5.5% | 0.6 MB |
| Plus owner calls (custom sets net of overlap with waves 2 and 6, Beyond Kamigawa, depth metric, retired SCP leftovers, rulebook PDFs) | about 222,000 more | 21.9% | 29.9 MB |
| **All** | **about 336,000** | **about 33%** | **about 32 MB** |

Without the owner calls, the tree loses about 114,000 lines (11%). The card-data rewrite in G would cut more, but that is a rewrite and its size is a guess (about 20,000 lines).

## Limits of this census

- References are found by matching identifiers as text. A name built at run time (`getattr(self, f"_phase_{name}")` at `cats_turn.py:513`) looks unreferenced. Overriding methods and decorated definitions are skipped. The import check and suite proof in wave 2 cover the rest.
- "Server-reachable" means importable from `src.server.main`, not executed. Only a traced game per mode would show code that loads but never runs. None was run, because of machine load.
- The SCRY/SURVEIL mismatch count is a lower bound for cards whose text and effect disagree.
- Whether the 26 direct-run test files pass today is unknown: they were not run.
- Whether the Draft door's client offers the custom MTG sets is a frontend question. For Beyond Kamigawa, no server or client code names it at all.
