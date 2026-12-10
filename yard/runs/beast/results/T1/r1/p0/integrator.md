# T1 r1 p0, integrator: the research folder joined

Stage T1 (research) of `beast`, round 1, shape `build`. Lane: words, at the folder `pnpm yard stage where T1 --game
beast` prints (`yard-trunk-lanes/words`). Every path below is from that folder's root. The research folder is
`docs/yard/beast/research/`. The lane's base was `61ce7382b`; its head at this report is `3c02cde56`.

## What was done

**A checkpoint at each unit's result.** Every unit had finished, and nothing was committed. One commit per unit,
each naming its paths:

| Unit | Commit | Paths (under the research folder) |
|---|---|---|
| tools | `d537cac10` | `tools/readers.py`, `tags.py`, `belongs.py`, `test_tools.py` |
| look | `7bfcf6304` | `look.md`, `references/sources.json`, `references.json`, `measure_refs.py`, `test_measure_refs.py`, `belongs/look.json` |
| genre | `490994fcf` | `genre.md`, `belongs/genre.json` |
| licence | `238195639` | `licence.md`, `entries/seed.json`, `entries.json`, `entries.py`, `test_entries.py`, `belongs/licence.json` |
| format | `e21065703` | `format.md`, `belongs/format.json` |
| comedy | `cb51fcc99` | `comedy.md`, `belongs/comedy.json` |
| capture | `d699ac3f8` | `capture.md`, `belongs/capture.json` |
| house | `ca7d2ca92` | `engine-costs.md`, `what-binds.md`, `engine/probe-search-{delve,beast,four-dollars}.json`, `belongs/house.json` |

Before each commit, the unit's own tests passed, and `tools/belongs.py lint` and `tools/tags.py` listed nothing.

**The join, the architect's steps 1 to 8:**

1. **`research.md`** (`ca352450f`, `b8864f821`). It has the gate, then sections 1 to 9:
   - 14 findings;
   - the capture space and the copy checks;
   - what the game may use: the send-up's lines, the licence, the entries and the trade marks;
   - four frames, ten tone rules with comedy's five seeded lines, look's five directions, and every proposed name;
   - what binds and what the engine carries;
   - four places where readers disagree;
   - one line for each later stage;
   - 25 forks;
   - what was not reached.

   It ends with the "Belongs to one work" table, as `tools/belongs.py table` prints it (263 rows).
2. **The entries.** `entries.py add` was run for the five entries that `genre.md` names and the seed lacked: SCP-079,
   SCP-173-J, SCP-2006, SCP-321 and SCP-590. That run found a defect (below), which is fixed in `1277f596c`.
   `entries.json` now holds 107 entries: 29 usable, 58 unsettled, 20 not used. A rebuild from the cache gave the
   first 102 entries unchanged. `entries.py check research.md` lists only entries that §3.3 names as not for the
   game, plus §6 and the belongs table, which name them in order to list them.
3. **The names check.** `tools/belongs.py check research.md --section 4.4` exits 0, with no hit over 263 rows. Hits
   elsewhere in research.md are works it names in order to list them (rule 8).
4. **Tags.** `tools/tags.py` lists nothing on research.md (208 blocks, 143 citations) and nothing on the eight
   readers (1,168 blocks, 1,293 citations).
5. **The tools' tests** pass at the head: `tools/test_tools.py` 28, `references/test_measure_refs.py` 28,
   `entries/test_entries.py` 22 (21 from the unit, plus the regression test). Delve's probe tests pass 16 of 16. The
   probe was run with `node --test ../docs/yard/delve/research/engine/probe-search.test.ts` from `yard/`.
6. **Re-measure from an empty cache.** `measure_refs.py measure` was run with `BEAST_REF_CACHE` set to a new empty
   folder and `-j 2`. It fetched all 243 pictures and gave 41 references, 243 pictures and 0 failed, with method
   `6fb7d8d6992a`. It equals `references/references.json` key by key: every reference, the summary, `failed` and
   `method`.
7. **The loop.** `pnpm game --game beast --workers 3` failed 11 of 35 steps. No unit caused this. The diff under
   `yard/` from the base to the head is empty, so the result is the base's. Every failure comes from one cause: the
   lane has no `yard/packages/shell/node_modules`, so `react`, `vite`, `@playwright/test` and `@yard/protocol` do not
   resolve there. The failing steps:
   - the tsc runs that reach the shell: the scaffold client, shell, play-server, loops, the art check, harness and
     `tsconfig.test.json`;
   - the play-server tests, the screen-check tests and the harness tests;
   - in the fast tests: `runlog-read` (run alone, it also fails on `@yard/protocol`), `facts-frames` and
     `facts-plants`.

   24 steps pass, among them the ledger check, the content and engine tsc runs, the story, art and audio tests, and
   the harness's shapes and briefs. The wiki step is listed as not run, because beast names no wiki yet. Filed as
   `T1-lane-deps`.
8. **Asks.** Every ask the hand-offs name was already filed (`T1-tools`, `T1-refs`, `T1-census-holders`,
   `T1-credits`, `T1-notice`). The research leaves three more, filed in `run/asks.jsonl`:
   - `T1-ln12-rows`: LN12 has no ledger row.
   - `T1-entries-check`: a check that no stage may write. `entries.py check` should run from T2 on.
   - `T1-lane-deps`: the lane's missing shell dependencies.

**Smaller edits to the units' files:**
- `licence.md` §6 has a bullet for the join's five entries, and its R21 row now gives the seed's page count as it
  stands (`3c02cde56`).
- `belongs/licence.json`: `licence-6` gains `scp 321` and `scp 590`, and a new row, `licence-34`, covers SCP-2006.

## The gate, part by part

The words in `graph.ts`: "every claim tagged read, counted, inferred or judged; 40 references with no stops".

- **Every claim tagged read, counted, inferred or judged.** Met. There are 0 untagged claims, 0 unresolved citations
  and 0 addresses:
  - in research.md's sections 1 to 9: 208 blocks and 143 citations;
  - in the eight readers: 1,168 blocks and 1,293 citations.

  The source is `python3 tools/tags.py` on the nine files, which exits 0. research.md's gate section gives the counts
  with their commands. The tag check is still per game and not registered (`T1-tools`).
- **40 references with no stops.** Met. 41 references were measured for hue, chroma, near-black and edges. They
  come from five families of at least 8 each, with 243 pictures and none failed. Measured again from an empty cache,
  they come out identical. The measured file waits on the harness to record it for the art check (`T1-refs`). Beast's
  run has stops (1, 2 and 3), so the 40 is asked and is not a bar.
- **The rest of the T1 row.** Every figure carries its population, in the reader that counted it. No parity table is
  owed (the architect's D1). `format.md` §4 stands in for one with the videos' on-screen grammar.

## Defects

- **`entries.py` read a deleted entry's page as a usable entry.** The pages of SCP-321 and SCP-590 now open the
  wiki staff's removal notice. A fetch reads that notice as the entry: free text and no pictures. So both pages came
  back `usable`, although the wiki deleted them with their banned author's works. Only a seed line had kept SCP-1004
  and SCP-963 out.
  - **The fix:** a `REMOVED` table keyed by the notice's title. A page that holds the notice is now `not used`, with
    the staff's reason, and no seed line is needed. The data test reads the same rule.
  - **The regression test:** `entries/test_entries.py`
    `Rule.test_a_page_the_staff_replaced_with_a_notice_is_not_used`. It fails without the fix (checked by emptying
    `REMOVED`) and passes with it.
  - **A related change, for consistency:** `LIKENESS` gains SCP-173-J. The entry copies SCP-173's text, so it
    carries the sculpture's look, as SCP-173 does.
- **Base problems, one line each:**
  - The words lane lacks the shell package's dependencies, so 11 of the loop's 35 steps fail at the base
    (`T1-lane-deps`).
  - The house SCP card game names 11 entries, credits none, and names SCP-1004, which the wiki deleted (licence).
  - Delve's probe writes the pack's export name into its `game` field, not the game's id (house).

## Late notes

As `run/late-notes.md` stood at the last read (LN6 to LN12; no row was added during the stage):

- **LN6, taken.** The Beast as an SCP who cages is the frame of every story seed (§4.1) and of finding 2. The hero's
  word stays the hero's: `belongs.py lint` refuses "beast" as a match string, and finding 12 keeps "Beast" plus a
  noun off his things.
- **LN7, taken.** The hundred days is recorded as the owner's example, to be built first as given. Its beats are
  finding 3, its thumbnail finding 4, and its clock conflict with L75 fork 8.1. No number of it was moved.
- **LN8, taken.** Every frame locks up the Foundation as well (§4.1). Finding 1 sets the goal against the genre's
  escape games. §5.1 carries the row.
- **LN9, taken.** The folder reads both worlds, SCP (genre, licence) and the challenge video (format), and reads
  them as a roguelike (capture, engine, binds).
- **LN10, taken.** Format's 15 ability seeds, each a capture, are listed in §4.4. The names check finds no hit there.
- **LN11, taken.** The comedy reader, the ten tone rules of §4.2, and the jokes in the frames.
- **LN12, taken.**
  - (1): the belongs list (263 rows) and §3.1.
  - (2): the licence reader, the 107 entries, the fix above, §3.2 and §3.3, and the asks `T1-notice`, `T1-credits`,
    `T1-entries-check` and `T1-ln12-rows`.
  - (3): capture and §2, and findings 7 and 8.
  - (4): tone rule 1, comedy's line test, and the not-a-target rows.

## Decisions

- **SCP-321 and SCP-590 are settled by the tool, not by seed lines.**
  - Alternative: mark them `not used` in the seed, as licence did for SCP-963 and SCP-1004.
  - Evidence: the seed fix leaves the next such page open. The tool fix catches every page that holds the notice.
  - Overrule: empty `REMOVED` in `entries.py` and add seed lines.
- **SCP-173-J is not used, by likeness.**
  - Alternative: let the rule decide, which would make it `usable`, since its page has no pictures.
  - Evidence: it copies SCP-173's text word for word, and licence judged SCP-173 not used because its look is the
    sculpture.
  - Overrule: delete its line in `LIKENESS` and build again.
- **Six frame seeds are joined into four** (§4.1): the two hundred-day seeds into one, and the procedures seed with
  the office seed.
  - Alternative: carry all six seeds as written.
  - Evidence: the architect asked for three or four frames. The joined seeds share a want.
  - Overrule: T2 reads the six seeds in the readers' hand-offs.
- **One fork is added to the readers' list:** 8.25, the owner's reading of "shows or showed" (licence's decision
  D-L2), which licence left as a decision and not a fork.
  - Alternative: leave it in licence's decisions.
  - Evidence: 58 unsettled entries wait on it, and only the owner can settle it.
  - Overrule: drop the row.
- **The lane's dependencies were not installed.**
  - Alternative: run `pnpm install` in the lane, so the loop runs green.
  - Evidence: the lane's setup is the harness's, and this change touches nothing under `yard/`.
  - Overrule: install, then run `pnpm game --game beast` again.

## Open

- The loop fails 11 of 35 steps at the base because the lane lacks the shell's dependencies (`T1-lane-deps`).
- No check holds LN12, and LN6, LN9 and LN10 stay pending after T1 (`T1-ln12-rows`, `T1-census-holders`).
- Nothing runs the entries check from T2 on (`T1-entries-check`). The tools are copied per game, and the tag check
  is not registered (`T1-tools`).
- The art check does not read beast's references yet (`T1-refs`).
- The repository has no licence notice. The version and scope are the owner's (`T1-notice`), and the Credits drawer
  has no place for SCP credits (`T1-credits`).
- 58 entries are unsettled. They wait on a source for each unknown picture, or on the owner's reading of fork 8.25.
- Format's R32 and R34 to R56 were read through a summarising fetch. Their quotes need a check against the pages
  before a later stage quotes them.
- comedy's bright-voice count (F17) rests on one reader's judged column.

## What was done and what is open

**Done:**
- A checkpoint at each unit's result.
- research.md, with the gate met in both parts.
- The entries defect, fixed with its regression test.
- The five missing entries added.
- The references re-measured identically from an empty cache.
- Three asks filed.

**Open:**
- The loop's 11 failing steps. They are the base's, from the lane's missing shell dependencies (`T1-lane-deps`).
- The asks above, which wait on the harness, graphics and the owner.
- 58 unsettled entries.
