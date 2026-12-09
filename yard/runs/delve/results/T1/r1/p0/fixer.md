# T1 r1 p0, fixer: the verifier's findings fixed

Stage T1 (research) of `delve`, round 1, shape `build`. Lane: words (`yard-trunk-lanes/words`, branch
`yard/delve/T1`, base `83f3b094`). Paths below are from the lane's root; the research folder is
`docs/yard/delve/research/`. Nothing is committed: the change is in the lane's working tree, 13 files.

## The gate, part by part

The gate in `graph.ts`: "every claim tagged read, counted, inferred or judged; 40 references with no stops".

| Part | State after the fixes | Where |
|---|---|---|
| Every claim tagged | Met, under a stricter `tags.py`: a tag word must end at `]`, `:`, `,`, `;` or a space, a tag quoted in code does not count, and a "Caption for every table" covers rows only. research.md sections 1 to 8: 309 blocks, 3 listed (the same three non-claims), 434 citations, none unresolved. The eight readers and `parity.md`: 1,730 blocks, 19 listed, each a scope line, a tag legend or a caption. Three legends are newly listed because their only tags sat in code; the two `engine-costs.md` lines the verifier named are now tagged. `check.md` lists 30. | research.md "The gate" line 1 |
| 40 references | Met. 600 entries (485 outside, 115 repository); every one of the 669 reader rows is named. `refs.py check` exits 0 and now also checks that an entry's address is its rows' and that a repository path starts at the repository's root. `refs.py new` prints nothing. | research.md "The gate" line 2, References 594 to 600 |

## Findings fixed, each with its test

Every test below fails without its fix. I checked each by undoing the fix in a copy and running the suite
there: 8 of 8 for the tools, 16 of 16 for `measure_refs.py` (the verifier's 14 surviving mutations and two
it caught already), 7 of 7 for the probe.

| # | Finding | Fix | Tests |
|---|---|---|---|
| 1 | `test_measure_refs.py` missed wrong measures | No code change. Eight tests pin what was unpinned: a striped 1920 x 1080 picture whose figure band holds no edge, held field by field against measure.py run directly, and a summary checked spread by spread; the orange split on pixels at L* 44.6 and 45.4 and C* 34.6 and 35.4; hue spread as exp(entropy); the first of equal bands dominant, as in rules.ts; round 0's row riding along; Commons at 640 px for the control, through a fake API; a store screenshot found by its pinned file after the list is renumbered; a file measure.py cannot read landing in `failed`. | `references/test_measure_refs.py`, 17 pass (9 before) |
| 2 | A "Caption for every table" covered bullets | `readers.py` `_cover`: a table caption covers table rows, a list caption covers bullets and the paragraphs inside lists. No real block changed. | `tools/test_tools.py` |
| 3 | `refs.py check` did not compare an entry's address with its rows' | `check` lists an entry whose address is not the address of any row it names. Site-name rows are not compared. `normalise` drops a trailing "." (entry 326, R.U.R., was the one hit). The verifier's 460/461 swap on the real files is now listed twice. | `tools/test_tools.py`, two tests |
| 4 | The probe's cap cross-check and summary were untested | `expansionsOf` now throws, naming the seed and turn, when its walk and the search's cap flag disagree, so no caller can skip the check. Tests: the disagreement throws; `summarise` is checked field by field on decisions whose fields all differ; each decision's chance plays and engine steps equal a fresh re-run's. `tsc` under the base config is clean. | `engine/probe-search.test.ts`, 13 pass (10 before) |
| 5 | Bracket words that are not tags counted as tags | `TAG` needs `]`, `:`, `,`, `;` or a space after the word, and code spans are blanked before tags and citations are read. Offsets keep their newlines, so line numbers are unchanged. | `tools/test_tools.py` |
| 6 | Two rules the real files depend on were untested | Tests only: a reader named just before an id ("L75, look R1") sets the reader, and the same words without that adjacency do not; `check.md`'s rows are resolved, not required. | `tools/test_tools.py`, two tests |
| 7 | The gate's line 1 overclaimed | `engine-costs.md`: the corrections line gets `[read: check §3.4; ...]` and the kickoff quote gets `[read: the kickoff]`. Gate line 1 is restated with the new counts. | (a text fix) |
| 8 | L55 met in part | Every item is now tried in order: the page, the site's API or the Wayback Machine, then the browser. See below. | (research, not code) |
| integrator's | `what-binds.md` wrote `yard-trunk/` before repository paths | 35 rows and 21 research.md entries now write the repository path, marked `(yard-trunk)`. `refs.py check` lists a reader row whose repository path starts in a folder the repository's root does not hold. It reads the checked-out root and `git ls-tree`, so a sparse worktree passes. | `tools/test_tools.py` |

Tests added, by name, in `docs/yard/delve/research/`:
`tools/test_tools.py`: `test_a_table_caption_covers_rows_and_a_list_caption_bullets`,
`test_a_tag_word_run_on_or_quoted_in_code_is_not_a_tag`, `test_a_reader_named_just_before_an_id_sets_the_reader`,
`test_check_md_rows_are_resolved_not_required`, `test_an_entry_whose_bracket_names_another_address_fails_the_check`,
`test_an_address_ending_in_a_dot_is_its_entrys_and_site_names_are_not_compared`,
`test_a_path_under_a_worktree_folder_fails_the_check`.
`references/test_measure_refs.py`: `test_a_reference_carries_measure_py_s_numbers_and_the_summary_spreads_them`,
`test_orange_split_cuts_at_l_45_and_c_35`, `test_spread_is_the_exponent_of_the_band_entropy`,
`test_dominant_takes_the_first_of_equal_bands_as_rules_ts_does`, `test_round_zero_s_values_ride_with_a_reference_it_measured`,
`test_commons_is_fetched_1920_wide_and_640_wide_as_round_zero_s_control`,
`test_a_store_screenshot_is_found_by_its_pinned_file_not_its_position`, `test_a_picture_measure_py_cannot_read_lands_in_failed`.
`engine/probe-search.test.ts`: "throws when the plans and the search's own cap flag disagree", "spreads each field
of its own, and counts cap hits and searches that met hidden information", "each decision's chance plays and engine
steps are its re-run's own".

## Finding 8: what the retries reached

| Item | Tried | Result | Folded into |
|---|---|---|---|
| Reddit's first-night thread (genre) | JSON listing and api.reddit.com 403, old.reddit redirects; Wayback's old.reddit copy (2023-06-06) | Read whole: 41 comments, 32 top-level, 30 first-day or first-night stories. 13 end in death, against 10 of the 12 the journalist quoted. 15 hide the night out. | genre §7, R112; research.md finding 15 |
| The lava-death lists (genre) | Search: opinion listicles; the one page with percentages refuses a plain fetch and its WordPress API, and has no Wayback copy; read in the browser | It credits its figures to one person's count and links to no data: not used | genre §12, rewritten |
| Polygon's and SI's Stacklands reviews (craft) | Polygon found through Wikipedia's API, SI by search; both read through Wayback | Finding recipes as fun; scattered piles; the late game's battle planning | craft F1, R76, R77 |
| Two Medium essays (siege) | Plain page and `?format=json` 403; Wayback copies | Monster Train's floors as three axes, sums past mental arithmetic, the runaway victory; Fights in Tight Spaces' facing and fixed intents, linear combos | siege 1.1, 1.3, finding 5; R95, R96 |
| The Epic feature on Fights in Tight Spaces (siege) | Page 403, no Wayback copy; the store's content API | Cards as the hero's improvisation; space control over damage (James Parker) | siege 1.3, R97 |
| Automaton's and GamesRadar's pages, the Epic news page (deck) | Round 0 kept no address. Automaton's Slice & Dice article found by search, read through its WordPress API; GamesRadar not found | Rerolls are limited so one mistake does not end a run. How enemies target is still not stated. | deck 2.7, §7, R84 |

The seven pages are research.md entries 594 to 600, under "Added for the gaps". I used the browser once, for one
page, holding `run/notes/T1-r1-browser.lock`, and closed the pane after.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| A bare `[read]` still counts as a tag | Require a source after `read` | The verifier's own fix keeps `]` after the word; the research files hold 8 bare `[read]` tags, most in captions or legends whose source is named in words | Change `TAG` and give those 8 a source |
| The address check fails `refs.py check`, not a warning | A warning | It lists 0 entries on the real list once a trailing "." is dropped; a swap should stop the gate | Print it to stderr and exit 0 |
| Fixed `what-binds.md`'s paths, and made `check` refuse a path outside the repository's root | Teach `normalise` to drop `yard-trunk/` | The worktree name is not a path; a rule on the root catches any worktree name | Revert the rows and strip the prefix in `normalise` |
| `expansionsOf` throws itself and returns no `capHit` | Keep the check in `measure` and inject a search to test it | A check inside the function cannot be skipped by a caller | Move the check back and add an injected-search test |
| Edited research.md (gate counts, finding 15, section 8, references), which the architect gave to the join | Leave research.md stale for a later join | Findings 7 and 8 change its counts and its section 8 | Revert research.md and rejoin |
| The Reddit coding counts top-level replies that tell the writer's first day or night; 2 that do not are left out | Count all 32 | Population stated beside the figure | Recount with the rule you prefer |
| Medium essays cited by their `medium.com/p/<id>` addresses | The author-handle addresses | The Public rule on account names | Use the handle addresses |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN10, no row added while I worked.

- LN1 taken: the fixes ran through the stage's lane and the harness's brief.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: the new reading serves the block world. First nights spent digging in, and Stacklands' crafting reviews.
- LN5 not mine: Four Dollars' animation; ask `T1-ln5-scope` stands.
- LN6 taken: I did only the round's debts: the verifier's findings and section 8's gaps. I did not repeat round 0's reading.
- LN7 taken: no new name needed a "Belongs to one game" row. Monster Train's and Fights in Tight Spaces' terms are already listed.
- LN8 not mine: the story is T2's. Finding 15's corrected first night (a hiding place more often than a death) is there for it.
- LN9 not mine: the look is T6's. `measure_refs.py`'s red plus orange, near-black and edge fields are now pinned by tests.
- LN10 not mine: the drafts are T3's. The probe's cap check now cannot be skipped by a caller.

## What was done and what is open

**Done:** findings 1 to 8 and the integrator's finding fixed at their cause, with 18 tests across three suites,
each shown to fail without its fix; `tags.py`, `refs.py check` and `refs.py new` clean on the real files but for
the listed non-claims; seven unreached pages read and folded, and the gate's counts restated.

**Open, worst first:**

- The verifier's other 9 surviving tool mutations change no output on the real files and stay untested: ranges, wrapped entries, a file citing its own table, a headline after a heading, bare id brackets, HTML comments, an empty or unknown reader. Worst 1.
- `check.md` lists 30 untagged blocks: round 0's check, which no stage writes. Worst 1.
- Still not reached, each with its reason in its reader: the founder's funnel among all players (needs an account), the DominionStrategy wiki (it asks automated readers to stay out), GamesRadar's page (no address or subject kept), whether Slice & Dice's enemies target by rule. Worst 1.
- The asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`, `T1-ln4-holder`, `T1-art-poses` wait on other lanes.
