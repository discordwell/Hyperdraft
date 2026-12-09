# T1 r2 p0, fixer: the verifier's five findings fixed; every break caught

Stage T1 (research) of `delve`, round 2, shape `build`. The lane is words (`yard-trunk-lanes/words`, branch
`yard/delve/T1`, head `4e8bef13`). Paths start at that lane's root. The research folder is `docs/yard/delve/research/`.

I changed tests and one docstring. No research words, no number and no title changed. The four files are left
uncommitted for the integrator or the stage end (LN11):

- `engine/probe-search.test.ts`
- `references/test_measure_refs.py`
- `tools/test_tools.py`
- `tools/readers.py` (docstring only)

## The findings, fixed

No finding was a code defect. Each was a break the suites did not catch. The fix in each case is a test that fails
on that break. The verifier's runner proves it (see "The breaks" below).

| Finding (worst) | Breaks | Fix | Test |
|---|---|---|---|
| 1 (2). The wide measure is untested where it can be wrong | P8, P10, P11, P15 to P19 | `widen` is run against a best value set to the wide best less 0.5, plus 0.5 and equal, and must give gaps 0.5, -0.5 and 0 with worse true, false and false. The probe also looks through dev seed 0 for the first search where beam 50 finds a better plan while the default ends below its cap. The probe's wide block must report beam 50, the cap raised in step, the gap measured independently, `worse` and the wide cap flag. The test also shows that raising the cap alone changes nothing there, so the gap comes from the beam. The summary's wide block is checked field by field on made-up decisions where every count differs (2 worse, 1 below, 3 cap hits), and the worse gaps' spread is not the spread of all gaps. | `probe-search.test.ts`: "widen: the gap is the wide best less the default's, and any gap above zero is worse"; "a wider beam that finds a better plan: the probe reports that beam's gap and calls the default worse"; "the wide block counts and spreads each wide field of its own, and refuses a mix" (replaces "a wide summary counts the searches whose default best is worse, and refuses a mix", which compared 0 with 0) |
| 2 (1). The re-run check is tested on one condition of three | P2, P3, and P7 beside them | Another best value, and another cap flag, are each refused. A decision's `ms` must not be the bot's time. | "a re-run that is not the bot's own search is refused: another plan count, best value or cap flag"; "a decision's time is its re-run's own, and the bot's time is kept apart" |
| 3 (1). Four parts of the tag fixes are untested | T2, T5, T6, T8 | `[read-only R9]` cites nothing. A citation after a code span that wraps keeps its own line. Under a table, a paragraph whose only tag is in code captions nothing, while `` `tags.py` [counted: ...] `` does. A paragraph inside a list is covered by "Caption for every list". | `test_tools.py`: `test_a_tag_word_run_on_or_quoted_in_code_is_not_a_tag_and_cites_nothing` (was `..._is_not_a_tag`), `test_a_citation_after_a_code_span_across_lines_keeps_its_line`, `test_a_trailing_caption_reads_its_tag_outside_code`, `test_a_table_caption_covers_rows_and_a_list_caption_bullets` (extended) |
| 4 (1). Three rules of `refs.py check` are untested | T16, T23, T24 | A row under a folder that git lists at HEAD but the tree lacks (a planted repository, the folder committed and then removed) passes, and a folder neither holds fails. A row in each of the six other merged readers must be named. An entry with no bracket fails. | `test_a_path_under_a_folder_a_sparse_worktree_lacks_passes_the_check`, `test_a_row_of_every_merged_reader_must_be_named`, `test_an_entry_with_no_bracket_fails_the_check` |
| 5 (1). The printers behind look.md have no test, and nothing checks look.md against them | M19 to M25 | `Printers` builds four made-up references from `ref_mean` and `summarise`. `table` must print a known row: red plus orange 15% against red's 10%, and the three largest bands in order. `table --orange` must print brown, tan and vivid. `compare` must flag a 4-point move and not a 2-point one. `counts` must count 0.445 near-black as dark and 0.4449 as not dark. A reference's mean orange split must keep all three parts. The orange-split test gains a stripe of orange hue at C* 14.3: it is muted to measure.py, so a move of either copy of the saturation rule breaks the sum. The upscale test gains pictures enlarged by 4% (not marked) and by 6% (marked). look.md's measures table must equal `table`'s output on `references.json`, line for line. | `test_measure_refs.py`: `Printers` (6 tests); `test_orange_split_adds_up_to_the_orange_band` and `test_both_edge_kinds_and_the_upscale_mark` (extended) |

These breaks were not among the findings, but they survived the suites as well, so I tested them too:

- T13, T14, T18 and T30, from the verifier's table.
- Round 1's nine surviving tool breaks, which were open since round 1.

The tests that catch them:

- `test_an_entry_is_compared_with_every_row_its_bracket_names` (T13).
- `test_an_address_ending_in_a_dot_is_its_entrys_and_site_names_are_not_compared`, extended with an entry whose own address is a site name (T14).
- `test_an_outside_address_is_not_held_to_the_repository_root` (T18).
- `test_an_entry_s_address_is_its_last_part_when_its_title_holds_a_full_stop` (T30).
- `test_a_range_covers_every_id_in_an_entry_s_bracket_and_in_a_citation`.
- `test_an_entry_wrapped_over_two_lines_keeps_its_bracket`.
- `test_an_unknown_or_missing_reader_in_an_entry_s_bracket_fails_the_check`.
- `test_a_file_with_its_own_table_cites_it_by_bare_id`.
- `test_a_headline_under_a_heading_a_bare_id_and_a_comment`.

`tools/readers.py`: `_cover`'s docstring now says a trailing caption's opening tag is read with code spans blanked.
The code already worked this way, and now a test holds it.

## The suites

Each suite ran alone in the lane, with no worker pool:

| Suite | Before | Now |
|---|---|---|
| `python3 -B tools/test_tools.py` | 22 ok | 35 ok |
| `python3 -B references/test_measure_refs.py` | 17 ok | 23 ok (about 9 s) |
| `node --test ../docs/yard/delve/research/engine/probe-search.test.ts`, from `yard/` | 13 pass | 16 pass (about 5 s; the wider-beam search about 3.5 s) |

`probe-search.test.ts` and `probe-search.ts` pass `tsc` under `yard/tsconfig.base.json` (strict) with node types.

## The breaks

I ran the verifier's runner unchanged on a fresh scratch copy of the research folder, outside the repository, with
the lane's `yard/` linked in read-only. Its 58 breaks all fail their suite now:

- tools 23 of 23;
- probe 12 of 12;
- `measure_refs.py` 23 of 23.

In the verifier's run, 29 passed. T13, T14, T18 and T30 needed a second and a third run after I added their tests.

Round 1's runner was not on disk, so I made its nine surviving tool breaks again from the round 1 verifier's
descriptions:

- a range in an entry's bracket, and in a citation, keeps its first id only;
- an entry's wrapped line is dropped;
- a file's bare ids no longer cite its own table;
- a headline right under a heading takes no tags;
- a bare id bracket cites nothing;
- an HTML comment becomes a block;
- an unknown reader in a bracket is not named;
- an id with no reader falls to genre.

As a control, all nine pass the suite at `HEAD`. All nine fail the new suite. After every run the scratch copy is
byte for byte the lane's folder. The runners and results are in the session's scratch folder (`t1fix/mutate.py`,
`t1fix/mutate_r1.py`, `t1fix/mutations-*.json`). They are not in the repository.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts`. No research words changed, so round 1's evidence holds. I reran
it after the changes:

| Part | Done | Where |
|---|---|---|
| Every claim tagged read, counted, inferred or judged | `tools/tags.py research.md` lists 3. The eight readers and `parity.md` list 19. All are non-claims, with no unresolved citation. These are round 1's counts. | research.md "The gate", line 1 |
| 40 references with no stops | `tools/refs.py check` exits 0 and prints nothing. `refs.py new` prints no entry. 43 visual references are measured, and look.md's measures table now equals `table`'s output under a test. | research.md "The gate", line 2; `references/references.json` |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN12.

- LN1 taken: I worked inside the harness's stage and lane, with the lane's tools and the verifier's runner.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: the block-world research stands unchanged. Its tools are now tested where the verifier found them
  loose, and the gate's counts hold.
- LN5 not mine: this is Four Dollars' animation. Ask `T1-ln5-scope` stands.
- LN6 taken: I repeated no reading and changed no research words. look.md's table is now held to the tool that
  printed it.
- LN7 not mine: placed at T2. This round names, draws and sounds nothing.
- LN8 not mine: the story is T2's.
- LN9 not mine: the look is T6's. The red plus orange and near-black printers it will read are now tested.
- LN10 not mine: the drafts are T3's. The wide measure that K13 runs is now tested.
- LN11 taken: no title was rewritten. The four changed files are left uncommitted, for the integrator or the stage
  end to commit.
- LN12 not mine: placed at T2, the story's hook, title and villain.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| A trailing caption's opening tag is read with code blanked, so `` `tags.py` [counted: ...] `` under a table captions it. I kept this, put it in the docstring and pinned it (T5). | Read the raw text, so a paragraph that opens with a code span captions nothing | Round 1's F5 reads tags with code blanked everywhere. No real file has such a paragraph: the output is the same either way. | In `readers.py` `_cover`, change `b.prose.lstrip()` to `b.text.lstrip()`, and flip the last assertion of `test_a_trailing_caption_reads_its_tag_outside_code` |
| The wider-beam test looks through up to 200 searches of dev seed 0 for the first where beam 50 wins (about 3.5 s) | Pin one decision by its index | An engine change moves the index. A search for it does not break. | Pin the index found today |
| The look.md check includes the first game's row, which `table` reads from the graphics lane's `four-dollars.json` | Compare delve's rows only | look.md prints that row, so a change to that file leaves look.md stale | Skip rows that start with "The first game" in `test_look_md_holds_the_table_as_printed` |
| I tested T13, T14, T18, T30 and round 1's nine breaks too | Only the five findings | All are breaks of the same kind that survived. Each test is a few lines. | Drop those tests |
| The break runners stay in the scratch folder | Add a runner to the research folder | No stage asked for a runner in the repository, and the verifier kept its own outside the repository | Ask for `tools/breaks.py` |

## What was done and what is open

**Done:** I fixed the verifier's five findings with tests: 4 new, 1 extended and 1 replaced in the probe suite, 13
new and 3 extended in the tools suite, and 6 new and 2 extended in the measure suite. Every one of the verifier's 58 breaks
and round 1's 9 remade breaks now fails its suite. The suites pass: 35, 23 and 16. The gate's evidence is unchanged.
The four changed files are left for the integrator to commit.

**Open, worst first:**

- Ask `T1-clock` is overtaken: the trunk's guard at `da35a63b` finds no fault on the lane's diff (the verifier's
  run). The harness lane can close the ask. Worst 1.
- Round 1's asks to other lanes stand: `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`, `T1-ln4-holder`
  and `T1-art-poses`. Worst 1.
- `check.md`'s 30 untagged blocks stand. It is round 0's independent check, and research.md's gate lists it on a
  line of its own. Worst 1.
- Section 8's unreached sources stand. Reaching them is reading, which LN6 rules out for this round. Worst 1.
