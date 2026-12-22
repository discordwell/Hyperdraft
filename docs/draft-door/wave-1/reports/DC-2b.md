# DC-2b report: unreferenced definitions in the custom MTG sets

Branch `hd-w1/DC-2b`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Code head `5dbd11b70`, where the final suite ran. The commit after it adds only this report.

## What changed

311 module-level functions are gone from 17 files in `src/cards/custom/`, with 4,475 lines: the defs, the comments attached to them, blank lines, 14 section headers left with nothing under them, and 2 imports that only the deleted defs used. Every change is a deletion, apart from one import line shortened in place: `git diff --minimal --shortstat 7fdc571e6 5dbd11b70` prints `17 files changed, 1 insertion(+), 4475 deletions(-)`. No player or caller sees a difference. Every card the 19 custom sets register keeps its name, text, cost and function wiring, and the suite's outcomes are unchanged.

- **Pass 1.** The 303 entries `deadsyms.py` lists as `unreferenced` under `src/cards/custom/` at the base (3,718 def lines, the count in `dead-code.md §C`). They include the 52 Harry Potter `_OLD` defs: 48 `_hpw_s23_*_setup_OLD` and 4 `_hpw_s23_resolve_*_OLD`. One commit per set file, 17 commits.
- **Section headers.** One commit drops 14 comment headers whose every def was deleted: `SHAPE 4, 5, 7, 8` in `demon_slayer.py`, `SHAPE 1-4, 6-9` in `man_of_pider.py`, and the slice-14 and slice-10 family headers in `dragon_ball.py` and `naruto.py`, whose helpers had no users. Comments only: each module's AST is identical before and after.
- **Pass 2.** 8 defs that only pass-1 defs called: `_dms_s12_count_in_graveyard`, `_hpw_s23_count_{subtype,type,in_graveyard,in_hand}`, `ryomen_sukuna_setup`, `_spmc_s13_count_{in_graveyard,in_hand}`. After pass 1 nothing named them, so the Goal ("delete what nothing names") covered them. One commit per file, 4 commits. A third `deadsyms.py` run lists no unreferenced def in `src/cards/custom/`.
- **Imports.** One commit drops the 2 imports that only the deleted defs used: `typing.Callable` in `lord_of_the_rings.py` and `creatures_with_subtype` in `pokemon_horizons.py`. Nothing imports either name from those modules. After it, `ruff check --isolated --select F401,F811,F841 src/cards/custom/` gives the same findings as at the base. Only one line number moves.

**How I read "Do not touch ... the slice-N helper families".** Its own parenthetical says "delete only what nothing names, even where a live helper looks wrong". The `_OLD` defs the Goal names are themselves `_hpw_s23_*` defs. So I deleted unreferenced slice-N defs: 30 of the 311, plus the 52 `_OLD`. Every live slice-N helper, every card that uses one, and every SCRY/SURVEIL mismatch is untouched. If the owner meant the families to stay whole, revert the slice-N defs from the per-file commits. Nothing else depends on them.

## Commits (in order)

1. `731ccb8f1807535bcd122b1f09fd382d40da7744` delete the 3 definitions nothing names in legend_of_zelda.py
2. `18f5b425867f266a7f9003d0222ea5cdf3166653` delete the 10 definitions nothing names in attack_on_titan.py
3. `e7d49ef99e9dd67487cc1b1b22ba54fedd012fd1` delete the 72 definitions nothing names in demon_slayer.py
4. `68fc139c434fad412548e909c78fcebdaf17d0ad` delete the 7 definitions nothing names in dragon_ball.py
5. `d872870c0b3d2a031bdf7763ea6bdbd77647bdc0` delete the 4 definitions nothing names in fae_but_mid.py
6. `52cc17501a0b71358a5ecf22ec5201d81f985b76` delete the 55 definitions nothing names in harry_potter.py
7. `a1f7a635674be8cf6e707ada7f17ebf5c7e8cfd8` delete the 18 definitions nothing names in jujutsu_kaisen.py
8. `ee708eadb9d29a152c23bc6b9e536d6b57136555` delete the 2 definitions nothing names in lord_of_the_rings.py
9. `08e5e43f5c8890e08f065ab23a49d8d67d2613c4` delete the 83 definitions nothing names in man_of_pider.py
10. `04066a3ba1111dfdcd94542056ad954b46630435` delete the 4 definitions nothing names in marvel_avengers.py
11. `a466a899957e83d062d4d505a36b20f987072779` delete the 2 definitions nothing names in my_hero_academia.py
12. `467fe7d6577cfc1ad94a81619803de9d5cefca73` delete the 5 definitions nothing names in naruto.py
13. `ada569ef1c9c8e0a86452c792d51123897bf4ee0` delete the 2 definitions nothing names in one_piece.py
14. `6478ae7bf542c553345c287025a778ad1e1125cf` delete the 7 definitions nothing names in pokemon_horizons.py
15. `5ba908ae27595cea6982a0090ce283a20666d142` delete the 6 definitions nothing names in princess_catholicon.py
16. `cb989ef4366ad535de358f053393d0ce9ef27f14` delete the 11 definitions nothing names in star_wars.py
17. `82f330e26888d029e963736cb96638b162d36d20` delete the 12 definitions nothing names in temporal_horizons.py
18. `59e80d3df2ff6dd646e7562882c5a961dd342196` drop the section comments left with nothing under them
19. `d6437cee4216bc30de138f96cabada893a80d7e7` delete the 1 definitions in demon_slayer.py that only deleted code named
20. `5ccb72392c4a54f0e0ff25a4e4227c94dd8c8573` delete the 4 definitions in harry_potter.py that only deleted code named
21. `e0b9217bfb3af0406c0ee6fa55e86eaac38a57d9` delete the 1 definitions in jujutsu_kaisen.py that only deleted code named
22. `10805f71c649ce24d6a0a9a2dd493c0127607037` delete the 2 definitions in man_of_pider.py that only deleted code named
23. `5dbd11b70` drop the two imports only the deleted defs used
24. this report

## Files changed, and per set file what was deleted

Lines are `git diff --minimal --numstat 7fdc571e6 5dbd11b70`, added / removed. No definition was restored: none broke an import or a test.

| Set file | Added / removed | Defs deleted (pass 1 + pass 2) | `_OLD` among them | Unused slice-N (`_<set>_s<N>_*`) among them |
|---|---:|---:|---:|---:|
| `attack_on_titan.py` | 0 / 101 | 10 + 0 | 0 | 3 |
| `demon_slayer.py` | 0 / 1004 | 72 + 1 | 0 | 1 |
| `dragon_ball.py` | 0 / 113 | 7 + 0 | 0 | 5 |
| `fae_but_mid.py` | 0 / 61 | 4 + 0 | 0 | 0 |
| `harry_potter.py` | 0 / 1058 | 55 + 4 | 52 | 4 |
| `jujutsu_kaisen.py` | 0 / 172 | 18 + 1 | 0 | 0 |
| `legend_of_zelda.py` | 0 / 22 | 3 + 0 | 0 | 0 |
| `lord_of_the_rings.py` | 0 / 45 | 2 + 0 | 0 | 0 |
| `man_of_pider.py` | 0 / 1234 | 83 + 2 | 0 | 3 |
| `marvel_avengers.py` | 0 / 41 | 4 + 0 | 0 | 3 |
| `my_hero_academia.py` | 0 / 50 | 2 + 0 | 0 | 0 |
| `naruto.py` | 0 / 107 | 5 + 0 | 0 | 4 |
| `one_piece.py` | 0 / 52 | 2 + 0 | 0 | 0 |
| `pokemon_horizons.py` | 1 / 105 | 7 + 0 | 0 | 0 |
| `princess_catholicon.py` | 0 / 33 | 6 + 0 | 0 | 0 |
| `star_wars.py` | 0 / 92 | 11 + 0 | 0 | 2 |
| `temporal_horizons.py` | 0 / 185 | 12 + 0 | 0 | 5 |
| **all 17** | **1 / 4475** | **303 + 8 = 311** | **52** | **30** |

Kept on purpose: `_spmc_the_lizard_setup` and `_spmc_symbiote_tendril_death_setup` in `man_of_pider.py`. `deadsyms.py` marks them "only tests", so tests name them and they are outside this brief. The two custom files with nothing unreferenced, `penultimate_avatar.py` and `studio_ghibli.py`, plus `pokemon_horizons_synergies.py` and `__init__.py`, are unchanged.

The deleted names, per file, are in each commit message.

## Proofs

**1. The candidate list.** `deadsyms.py`, copied to the unit's scratch folder so it would not overwrite the shared `deadsyms.json`, run at the base:

```
$ python3 <scratch>/deadsyms.py .      # at 7fdc571e6
  src/cards/custom                     unreferenced              303 defs   3718 lines
```

**2. Each name grepped again, string uses included.** `git grep -I -o -w -F -f names.txt HEAD -- src tests scripts frontend/src prompts .claude .codex data` (all file types, `.codex` read from HEAD) found 303 hits for 303 names: each name once, at its own def. Over the whole repo, two names also appear in a dated audit, `docs/audits/dbz_phase0_slice_audit_2026-05-28.md` (`_dbz_s14_count_subtype`, `_dbz_s14_active_caster`). That file is a record, not a caller. The pass-2 names were checked the same way at the pass-1 head: 8 hits for 8 names.

No dynamic lookup reaches these names. The custom set files hold no `globals()`/`vars()`/module `getattr`. The tests that `getattr` a custom module (`test_dms_spice.py:1389`, `test_jjk_spice.py:1237`, `test_tlac_spice.py:956`) pass names as string literals, which the grep counts. `test_marvel_avengers_interceptors.py:499` scans `dir(mod)` only to assert that some names are absent.

**3. Each commit changes nothing but the listed defs.** For each file, the deletion tool checks that the new module's AST equals the old AST with exactly the listed defs removed, and that every other removed line is a comment or blank. Then `ruff check --isolated --select F821` passes (no undefined name), both imports pass, and the fingerprint of all 4,871 registered custom cards is unchanged (`TOTAL 4871 682925679b8b34b1`; it covers every field, with each card's function fields as module + qualname). Whole branch:

```
$ python3 <scratch>/tools/ast_whole.py . <scratch>
src/cards/custom/attack_on_titan.py: 10 defs removed, rest of AST identical
...
src/cards/custom/temporal_horizons.py: 12 defs removed, rest of AST identical
TOTAL defs removed 311 files 17
```

That check covers base to `10805f71c`. The import commit `5dbd11b70` changes only these lines:

```
$ git diff 10805f71c 5dbd11b70 | grep '^[-+]' | grep -v '^[-+][-+]'
-from typing import Callable
-    other_creatures_you_control, creatures_with_subtype,
+    other_creatures_you_control,
```

**4. `python -c "import src.cards.custom"` and `python -c "import src.cards"` after each commit.** Replayed from `git archive` exports of each commit, outside the worktree (exit codes):

```
731ccb8f1 custom=0 cards=0
...
10805f71c custom=0 cards=0
5dbd11b70 custom=0 cards=0      (all 23 code commits: 0 and 0)
```

**5. suite_diff at the head.** Run with the coordinator's `run_suite.py` into `after.xml` / `after_direct.txt` at `5dbd11b70bfaa222ee4029a833d76bc247fc3523` (`after.head`). An earlier run at `10805f71c`, before the import commit, gave the same result.

```
$ python3 run_suite.py <worktree> <scratch> after
pytest exit 1          (253 failed, 12141 passed, 24 skipped: the same counts as base.pytest.log)
direct files 26
$ python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
12418 base ids, 12418 after, 0 differences
exit 0
```

No test id differed, so there were no flaky reruns to do. `after_direct.txt` is byte-identical to `base_direct.txt`.

**6. A fixed point.** `deadsyms.py` run at `10805f71c` (the import commit adds no def) lists no `unreferenced` entry under `src/cards/custom/`, only the two "only tests" defs above. Outside `src/cards/custom/` its unreferenced list is the same as at the base.

## Tests deleted, outcomes changed

None and none.

## Not done

Nothing from the brief. Three choices go past the literal step 1 ("take its unreferenced entries" at the base). Each has its own commits, so any of them can be dropped alone: pass 2 (8 defs, 75 lines, commits 19-22), the orphaned section headers (92 comment lines, commit 18) and the two imports only the deleted defs used (commit 23).

## Breaks for other units

- Not a break: `docs/audits/dbz_phase0_slice_audit_2026-05-28.md` names two `_dbz_s14_*` helpers that are now deleted. It is a dated audit outside this unit's files. Whoever owns stale docs (the doc-census work in `dead-code.md §H`) can leave it as history or drop it.
- Present at the base, outside this brief because the name is used: `star_wars.py` defines `wookiee_warrior_setup` twice (ruff F811), so the first copy is shadowed and never runs. The custom sets also had 150-odd unused imports before this unit. Both belong to whichever later unit lints the custom sets, if the owner keeps them (OWN-*, ask 4).
