# T1 r3 p0, fixer: the verifier's six findings mended

Stage T1 (research) of `beast`, round 3, shape `build`. Lane: words, `yard-trunk-lanes/beast/words`, branch
`yard/beast/T1`, head `d90468eb0`; the change is left uncommitted in the lane for the stage's end. Paths are from the
repository's root. "The folder" is `docs/yard/beast/research/`. My scratch folder is the one `pnpm yard stage scratch
T1 --game beast --round r3 --part p0 --seat fixer` prints; the pages fetched, the break copies and the two table
scripts are there.

## Result

Findings 1, 2, 3, 4 and 6 are mended in the research. Finding 5 is the harness's, and two asks are filed for it. A new
test file, `test_research.py`, holds every mend. Six of its nine tests fail on the base, and the other three fail
when `belongs/own.txt` or `titles/` is deleted. The gate passes, examined 2,328.

## The findings, one by one

1. **`counts.md` R1 to R8 named a code host's account and repository (worst 2). Mended.**
   - R1 to R7 keep the game's own files as their source, because no wiki page holds what they support: the tutorial's
     three pages, the tips' and keyword boxes' words, the green Poison length, the exhaust pile's count and Kunai's
     counter. I checked both Slay the Spire wikis through their APIs. Fandom has no Tutorial or Tips page, and the
     Intent, Poison, Kunai, Keywords and Mechanics pages give rules only.
   - Each Site cell now says what the source is: the desktop build's own files, read in a third party's decompiled
     copy on a public code host, which is not a Mega Crit release. The cells name no account and no path. Section 3's
     "R1's mirror" now reads "R1's copy".
   - R8 is re-sourced to the Slay the Spire Wiki's Ironclad, Silent and Mechanics pages, read 2026-12-12 through the
     API. They give 80 and 70 health and, by default, 3 Energy and 5 cards a turn. Every citation of R8 holds.
   - I checked every quotation that rests on R1, R5 and R6 against the files the counts unit saved. Each holds, with
     the files' format marks (`#r`, `NL`).
2. **Two names in `depth.md` (worst 1). Mended.**
   - Q-depth-5 now names v0.5's Fright payer "Never Seen This Before", its name at the tag. It says the share
     count's probe pack uses the earlier name, and it cites `mechanics/pen/cards.ts` at the tag.
   - R28 to R34 and two lines of the text now name the site "the Slay the Spire Wiki", as `threshold.md` does.
     research.md 10.7 had the same slip and is mended too.
3. **`counts.md` section 8: v0.5's raised and core counts could not be recounted (worst 1). Mended and recounted.**
   - D4v gains three columns: "In a starter fight, or a grown deck only", "Raised by the player" and "Core
     mechanic".
   - Its status row is split into three rows, Shaken, Riled and Counted, so that each kind has one row: 25 rows.
     Counted is the last boss's own and stays out of the totals.
   - Section 2 now states the two readings the cells use. A choice at the press counts as the player's play (holding
     the door, shutting it, a press with the bars short), as D4 counts Wildfrost's Redraw Bell, charged by waiting.
     Cards that move by the ordinary flow are "no", as D4 reads the piles. v0.5's core mechanic is the pen: its five
     counts and what they make. A dare is not part of it.
   - Section 8's caption says how each column is counted from D4 and D4v.
   - The recount gives v0.5's "Raised by the player" as **10 and 16**, not 9 and 15. Core stays 10 and 14, tooltip
     16 and 23, and nothing 1. **The cause:** the unit wrote no reading per row, so its 9 and 15 cannot be traced to
     rows, and "What raises it" alone allowed 7 to 11 (the verifier's range). The 10 starter rows that read "yes" now
     are Fright, panic, a thing's push, Shaken, bars, the push at the press, the days, cells, bursts and his Block. A
     grown deck adds the pot, Hype, Everybody Back In's number, an open dare, a forfeit due and Riled.
   - research.md 10.4's copies of D4s and D4v are regenerated from `counts.md` by a script. D4v keeps eight of its ten
     columns there.
4. **`belongs/own.txt` and `titles/` were held by nothing (worst 1). Mended with tests.** The tests check four things:
   own.txt holds `beast` and `the beast`; belongs lint refuses a planted row that matches `the beast`; the titles list
   is present, lints, and holds more than 10,000 titles; and "Dead Air" is among them.
5. **Breaks that pass the harness's tools (worst 1). The harness's to mend; asks filed.** I made each break again on
   a scratch copy, and each still passes. `T1-cite-resolve` covers an unknown reader name that falls back to the citing
   file's own R id, and a path citation that is never checked for its file. `T1-belongs-owner` covers one match string
   twice under one owner, and one work under two owner strings (the r3 architect's rule 7). No citation and no row in
   beast's research hits any of them today.
6. **research.md 4.4's "263 rows" read as round 3's (worst 1). Mended.**
   - 4.4's sentence is dated "at round 1's join, 2026-12-10". Before, it said "at the join's last commit".
   - The gate section's part 4 states 4.4's check run again over the 324 rows: no hit.
   - The gate's lead gives the count after this round's fixes beside the join's: 2,328 examined, 2,287 blocks.

## Tests

`docs/yard/beast/research/test_research.py` has 9 tests. Run it from the folder with `python3 -B test_research.py`.

| Test | Finding | On the base `d90468eb0` |
|---|---|---|
| `NoCodeHostAccount.test_no_file_names_a_code_host_or_an_account_path` | 1 | fails |
| `SlayTheSpire2PagesSite.test_sequel_namespace_pages_name_the_slay_the_spire_wiki` | 2 | fails |
| `NamesFilesHeld.test_own_words_hold_the_hero` | 4 | passes; fails with `own.txt` deleted |
| `NamesFilesHeld.test_lint_refuses_the_hero_as_a_match_string` | 4 | passes; fails with `own.txt` deleted |
| `NamesFilesHeld.test_titles_list_is_held_and_read` | 4 | passes; fails with `titles/` deleted |
| `Section8Recounts.test_every_number_recounts` | 3 | errors (D4v has no such columns) |
| `Section8Recounts.test_research_copies_d4s` | 3 | errors |
| `BelongsCountDated.test_gate_states_the_names_check_over_the_live_rows` | 6 | fails |
| `BelongsCountDated.test_every_other_row_count_names_its_round` | 6 | fails |

The recount test reads every number in section 8 from the tables it names: all eight fights, plus the teaching
columns wherever a cell gives a number.

## Runs at the end

| Run (from the lane's root unless it says otherwise) | Exit | Result |
|---|---|---|
| `pnpm yard check --stage T1 --game beast` (in `yard/`) | 0 | `research.tags` pass, examined 2,328 |
| `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research --json` | 0 | 14 files, 2,287 blocks, 2,225 citations, 0 listed |
| `belongs.py lint --dir docs/yard/beast/research` | 0 | 12 files, 324 rows |
| `belongs.py check ... research.md --section "4.4"` | 0 | no hit |
| `titles.py lint --dir docs/yard/beast/research` | 0 | 10,425 titles |
| `entries/entries.py check` on the five round 3 readers (from the folder) | 0 | no entry named |
| `test_research.py`, `entries/test_entries.py`, `references/test_measure_refs.py` (from the folder) | 0 | 9, 34 and 28 tests |
| `unittest` on `yard/tools/research` | 0 | the harness's tool tests pass |

I did not run the whole-game loop. The change touches only the folder, and the loop is the integrator's.

## Carried and dropped

- **Carried:** all of the round's work: the five readers, the join's research.md and section 10, the 58 questions,
  the belongs rows (324, none changed), the titles list, and round 1's readers and sections 1 to 9. Hype, the premise,
  Duck's answer and the hundred days as given (LN7) stand in every question as the units wrote them.
- **Dropped:** the account name and repository path in `counts.md`; the decompiled copy as R8's source; D4v's
  combined status row; the figures 9 and 15.

## Asks

- **Filed:** `T1-cite-resolve` and `T1-belongs-owner`, both to `harness`.
- **Still open from the round, to the harness:** `T1-questions-answered`, `T1-titles-nav` and `T1-browser-hold`.
- **No open ask is addressed to words.**

## Decisions

- **D1. Finding 1: the game's files stay R1 to R7's source, described and not named.** Alternative: cut the claims
  that rest on them (much of section 3's two tables and section 5's first bullet), or name the copy. Evidence: no wiki
  page on either wiki holds the tutorial, the tips' words or the render facts, and the verifier offered this mend.
  Overrule: cut those claims, or re-source them where a page turns up.
- **D2. Finding 3: how the cells read.** A choice at the press counts as a play, the piles are "no", and the core
  mechanic is the pen with its counts. Alternative: count cards played only, which gives 7 and 13. Evidence: D4's own
  cells (the Redraw Bell, Nob's Strength, the piles), applied to v0.5. Overrule: change the cells in D4v. The test
  recounts section 8 from whatever the cells say, so section 8 must move with them.
- **D3. Finding 3: the status row is split.** Alternative: keep one row, and list the rows counted under section 8.
  Evidence: Shaken is on the screen with the starter deck and Riled only with a grown one, so one row cannot hold
  both readings. Overrule: merge them, and give section 8 a list.
- **D4. Finding 6: one phrase in section 4.4 changed beyond its paths** ("at the join's last commit" became "at
  round 1's join, 2026-12-10"). The integrator's D4 had kept sections 1 to 9 to their paths. Evidence: there are two
  joins now, so the old phrase reads as the wrong one. Overrule: revert that phrase. Part 4 still states the check over
  324 rows.
- **D5. Finding 2: the card's earlier name stays beside its name at the tag**, because the share count, cited in that
  question, uses it. The card's name has no test: a test would have to map the probe pack's old names to the tag's,
  and no file holds that map. The site's name has a test.

## Done and open

**Done:**
- Mended findings 1, 2, 3, 4 and 6 in `counts.md`, `depth.md` and `research.md`. Recounted v0.5's raised counts as 10
  and 16, and named the cause.
- Added `test_research.py`, 9 tests, each shown to fail without its fix.
- Filed `T1-cite-resolve` and `T1-belongs-owner` for finding 5.
- Ran the gate, the research tools, the folder's three test files and the harness's tool tests. All pass.

**Open:**
- Finding 5, the harness's tools: `T1-cite-resolve` (5a, 5b) and `T1-belongs-owner` (5c).
- Carried from the round: `T1-questions-answered`, `T1-titles-nav`, `T1-browser-hold`, and the gaps in research.md
  10.7.
