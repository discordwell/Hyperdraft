# T1 r1 p0, fixer: the verifier's ten findings fixed

Stage T1 (research) of `only-skating`, round 1, the fixer. Lane: words, on `cb193128c`, changes uncommitted for the
stage's end. Every repository path is from the lane's root. Written 2026-12-13. Scratch work is in my seat's scratch
folder (`pnpm yard stage scratch T1 --game only-skating --round r1 --part p0 --seat fixer`): `fetched/` (Steam's Dead
Cells percentages, the barred-app searches), `old/` (the research folder at `cb193128c` with the new tests), `tools/`.

## In brief

- **All ten findings are fixed** in the research and held by tests in `docs/yard/only-skating/research/test_research.py`
  (10 tests before, 23 now, all pass).
- **Each new test fails without its fix.** Run on the folder as it stood at `cb193128c`, seven fail and one errors. The
  five check tests fail with the join's helpers put back (`tools/old_checks.py`).
- **The gate passes:** `research.tags`, examined 1,638 (was 1,636).
- **Four asks filed to the harness** for the check gaps the folder test now holds: `T1-parity-empty`, `T1-tags-bare`,
  `T1-lint-owner`, `T1-data-address`.
- No tracked file shrank. One file added: `references/barred.json`.

## The findings, as fixed

| # | Finding | Fix | Test |
|---|---|---|---|
| 1 | "The star gods in chains" is the setting's name for its C'tan; four rootless tropes offered in 4.4 | `star gods` added to xenos-31's match strings. The trope is renamed "the god who eats stars" in research.md 3.2 and 4.4 and in xenos.md. research.md 3.2 adds "Five rows held back". 4.4 moves the five (skull-servants, big and small auxiliaries, the god who eats stars, bird-headed hirelings, minor aliens) to a "Held back, not offered" line. Their belongs rows' `instead` now says "held back (research.md 4.4)" | `test_the_setting_s_own_name_for_its_star_gods_is_held`, `test_section_4_4_holds_back_the_tropes_with_no_root_outside_the_setting` |
| 2 | The "no Warhammer 40,000 reference" test missed Games Workshop's other games, Astartes, and an app under a plain name | `gw()` counts the setting, the company, the 20 other games grimdark holds, any game titled Warhammer, and the film Astartes. Every Steam app id in `sources.json` is checked against `references/barred.json`: 68 apps from Steam's store search API, 17 terms, read 2026-12-13 | `test_a_games_workshop_reference_under_any_name_is_found`, `test_no_measured_reference_is_a_games_workshop_work`, `test_grimdark_s_board_games_are_each_games_workshop_s_or_named_not` |
| 3 | An address in `belongs/*.json` or `engine/*.json` passed every check | The address test reads every `.json` and `.txt` file under the folder | `test_an_address_planted_in_a_belongs_row_or_the_census_is_found`, `test_no_address_in_a_data_file` |
| 4 | A parity row with `affordances: []` loaded | `parity_faults` refuses an empty list or a blank affordance; ask `T1-parity-empty` | `test_a_parity_row_with_no_affordances_is_refused` |
| 5 | Lint took any owner string | Every owner is held to shape B's formats; ask `T1-lint-owner` | `test_every_owner_is_in_shape_b_s_formats` |
| 6 | `tags.py` took a tag that names nothing | engine-costs.md's 24 bare `inferred` tags now name their basis ("from this row's cells, R1's scale"). The test allows a bare tag only in a file whose head defines it (look.md defines `[counted]` and `[inferred]`). Ask `T1-tags-bare` | `test_no_tag_names_nothing_unless_its_file_defines_it`, `test_a_bare_tag_planted_is_found` |
| 7 | research.md finding 8 gave the five finish games' mean as the four orange-led games' mean | research.md and look.md finding 1 now say: the five average 55% near-black at L* 24, the four orange-led 63% at L* 20 [counted: `references/references.json`] | `test_the_finish_s_figures_name_their_population` (recomputes both from `references.json`) |
| 8 | Dead Cells' no-hit range had no population, and the floor was wrong | chaos.md (findings, section 4) and research.md now give its twelve no-damage boss achievements at 1.5% to 19.9%. Re-read through Steam's global percentages API on 2026-12-13, added to chaos R28's route | `test_dead_cells_no_hit_range_is_its_twelve_achievements` |
| 9 | founder-24's "Stay off my lawn!" was held by eye only | Match string `stay off my lawn`. The owner's idiom "get off my lawn" stays free | `test_the_founder_s_lawn_line_is_held` |
| 10 | grimdark.md section 4 kept two held trope names | Renamed "The ruler bound to a throne" and "The police who sentence on the spot" there and in R61's "Used for". research.md finding 5 (section 1) and 9.2 say both files now use them | `test_the_readers_trope_names_hold_no_name` (every trope name in the grimdark, xenos and chaos D5 tables) |

research.md's "Belongs to one work" table is regenerated with `belongs.py table`; six rows changed. research.md's gate
section adds the count after this round.

## Checks, with exit codes

| Check | Exit | Result |
|---|---|---|
| `belongs.py lint --dir docs/yard/only-skating/research` | 0 | 9 files, 540 rows |
| `belongs.py check ... research.md --section "4.4"` | 0 | no hit |
| `tags.py --dir docs/yard/only-skating/research` | 0 | 1,586 blocks, 2,261 citations, nothing listed |
| `unittest discover ... -p test_research.py` | 0 | 23 tests |
| the new tests on the folder at `cb193128c` (scratch `old/`) | 1 | 7 fail, 1 error, as they must; the parity load also fails there because the scratch copy has no harness |
| `tools/old_checks.py` (findings 2 to 6, the join's helpers put back) | 0 | each test fails with the old helper and passes with the new one |
| `references/test_measure_refs.py` | 0 | OK, 1 skipped without the cache |
| `pnpm yard check --stage T1 --game only-skating` (the gate) | 0 | `research.tags` pass, examined 1,638 |

I did not run the whole-game loop `pnpm game --game only-skating`. The brief gives it to the integrator, and only
documents changed.

## Asks filed

- `T1-parity-empty` (harness): `parity.ts` loads `affordances: []`.
- `T1-tags-bare` (harness): `tags.py` takes `[counted]`, `[read]`, `[inferred]` with nothing after the word.
- `T1-lint-owner` (harness): `belongs.py lint` takes an owner off shape B's formats.
- `T1-data-address` (harness): widens last-train's `T1-sources-address` to every data file of a research folder.

## Decisions

- **The five rootless tropes are held back, not struck.** 3.2 keeps their rows and 4.4 lists them apart. Alternative:
  strike them, or read a second root now (Rahu and Fenrir for a star-eating bound god). Evidence: the cast map's "none
  read", and xenos's C'tan row, whose one root is Galactus. Overrule: move a trope back to the parties line after its
  roots are read.
- **The C'tan trope is named "the god who eats stars".** Alternative: "the world-eater" (World Eaters is a Chaos
  legion), or "the devourer" (Galactus's epithet). Overrule: rename it in research.md 3.2 and 4.4, xenos.md and the test.
- **Barred apps live in a data file,** `references/barred.json`, with route, date and terms. App 535760, "Unforgiving
  Trials: The Space Crusade", is left out with its reason. Alternative: put the ids in the test. Overrule: delete the
  file and the app half of `barred_references`.
- **look.md's 92 bare tags stay under its head's definition.** The test takes a bare tag only where a file's head
  defines it. Evidence: the verifier's own reading, and look's figures repeat. Overrule: delete `defined_bare` and
  write each tag out.
- **Dead Cells' range covers all twelve no-damage achievements.** Which bosses are DLC was not read. Overrule: read the
  achievements' bosses and name the base game's.
- **The held-back rows' belongs `instead` now begins "held back".** Before, xenos-52, xenos-57 and grimdark-32 offered
  the trope under a new name. Overrule: restore each `instead` and drop the test's last three lines.

## Late notes

Read at the start, at each append to my notes file, and before finishing: LN257 to LN274, 18 rows, unchanged.

- Taken: LN258 to LN261 (the frames and the cast map still hold the skater and the three wants; no frame changed),
  LN265 (no fix gives Games Workshop's objection as a reason), LN266, LN269, LN270, LN272, LN273 and LN274 (the
  setting's "star gods" held, five rootless tropes held back, Games Workshop's games and apps barred from the
  references, two held trope names renamed), LN267 and LN271 (the finish figures fixed on their population; no
  eighties or finish source is a Games Workshop work).
- Not mine: LN257 is T0's; LN262, LN264 and LN268 are placed at T2, LN263 at T3.

## Done and open

**Done:** findings 1 to 10 fixed at their cause, each with a test that fails without it; four asks filed; the gate, lint,
the 4.4 check, tags.py and the folder and reference tests run.

**Open:** the four check gaps stay in the harness until their asks are answered. The folder test holds each for this
game meanwhile. The five held-back tropes wait for a second root outside the setting. The integrator's open items stand
as it left them.
