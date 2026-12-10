# T1 r2 p0, fixer: the verifier's five findings fixed, each with a test

Stage T1 (research) of `beast`, round 2 (gap-briefs), shape `build`. Lane: words (`pnpm yard stage where T1 --game
beast`), branch `yard/beast/T1`, head `bd7f4c159`. Every change is under `docs/yard/beast/research/`, left uncommitted
for the stage's end. Paths below are from that folder.

## What was fixed

1. **`entries.py check` and unsettled entries (worst 2).** The code was right; no test held it. The Check test now
   has an unsettled entry (SCP-682). `check` must list it, and `main` must exit 1 on a file that names only it.
2. **The untagged-tail rule (worst 2).** `tools/readers.py`, `untagged_tail`. The old rule read only the first
   character after the last tag. Now a tail starts at either of two places:
   - right after the tag, when a capital or a digit opens what follows, past any lead (as before);
   - after any later stop followed by a space, however the next sentence opens: lower-case, a code span, a link, a
     bracket or a quote. This also covers a stop after a clause that runs on.

   Stops are found with code spans blanked, so the stop in `tags.py` ends nothing. A short list of abbreviations
   ("e.g.", "p.", "vs.") ends no sentence. Line and text are read from the block's own text, so a tail on a wrapped
   line reports its own line and a tail that opens with a code span keeps it. A clause that runs on to the block's
   end is still the tagged sentence's. On the research the rule lists exactly the two blocks the verifier found.
3. **licence.md:363-366 (worst 1).** "What it means for beast" now tags each sentence: `[judged]`, `[judged]`, and
   `[read: the rows]` for the pointer. The pointer is now exact: the four marks are rows licence-8 to licence-11, and
   the emblem is licence-7. `format.md:9-11`, the tag legend, is the other block the new rule lists. I moved its tag
   to the legend's end; the words are unchanged.
4. **"Beast Animations" (worst 1).** I read the fan wiki's own page through its API (revision 23265). It says Beast
   Animations is an inactive channel, formerly named MrBeast 3. It is now `format.md` R57. These places cite it:
   - format.md 6.1;
   - research.md finding 12;
   - `belongs/format.json` format-5's `why`.

   research.md's "Belongs to one work" table is printed again from `tools/belongs.py table`. Only the format-5 row
   changed.
5. **Eight small rules with no test (worst 1).** Each has a test now:
   - `_image` tag: a page tagged `_image` with no picture found is unsettled, and its picture is "(unnamed)".
   - Footer licence: a box with no "Licensed under" takes the footer's CC BY-SA 3.0 and stays usable.
   - Revision before: a picture removed under a "removed image" comment is found in the revision before it, on a
     page read in its commented revisions only.
   - Whole words: "orbsmith", "gamesmanship" and "seekorb" hit no row.
   - Lint: an empty owner fails, and so does a match listed twice in one row.
   - Commons width: the stub API now records the width asked. Commons must be asked for the width of measure.py's
     plate, `W`. The upscale test gains a 1700 x 1080 picture, which is upscaled only at that width.
   - Medium: a reference whose medium is "film" is refused.
   - Tail line: a tail on a wrapped line reports its own line (in finding 2's test).

Also fixed: genre.md:346, the claim the verifier found to "hold loosely" (genre R47). I re-read the page's wikitext
through its API (revision 8970). Both sides win respawn tickets by escorting captives out, and only the task force
wins them by damaging SCPs. The bullet now says exactly that.

research.md's gate counts follow the edits:
- 208 blocks and 144 citations in research.md;
- 1,170 blocks and 1,294 citations in the readers;
- tests: 32 in `tools/test_tools.py`, 28 in `references/test_measure_refs.py`, 34 in `entries/test_entries.py`.

## Proof

At the end, from `docs/yard/beast/research`, with `python3 -B`:

| Command | Result |
|---|---|
| `-m unittest discover -s tools -p test_tools.py` | 32 tests, OK |
| `-m unittest discover -s entries -p test_entries.py` | 34 tests, OK |
| `-m unittest discover -s references -p test_measure_refs.py` | 28 tests, OK |
| `tools/tags.py --map beast` over research.md and the eight readers | exit 0, nothing listed |
| the same at the lane's HEAD text, with the new rule | lists licence.md:364 and format.md:9 only |
| `tools/belongs.py lint` | exit 0, 7 files, 263 rows |
| `tools/belongs.py check research.md --section 4.4` | exit 0 |
| `references/references.json` | 41 references, 243 pictures, 0 failed (unchanged) |

Each fix was broken on a scratch copy of the folder, one break at a time. All 16 breaks were caught, each by its new
test:
- the round 1 tail rule restored, the digit start, the bold lead, the tail's line, the abbreviation list, the stop
  rule and the opening marks;
- match strings inside words, an empty owner, a match listed twice;
- `check` passing unsettled entries, the `_image` rule, the footer licence, the revision before;
- Commons asked at 1,280 px, the medium unchecked.

I did not run `pnpm game --game beast`: the brief gives the whole-game loop to the integrator. These changes touch only
the research folder's Python and documents. The loop's 11 failing steps are the base's: the lane lacks the shell's
packages (`T1-lane-deps`, `T1-lane-switch`).

## The gate, part by part

The words are stage `T1`'s `gate` in `yard/harness/graph.ts`.
- **Every claim tagged read, counted, inferred or judged.** Met, and checked more strictly than in round 1.
  `tools/tags.py` lists nothing over the 1,378 blocks of research.md and the eight readers, with the tail rule
  that now catches every shape the verifier planted. The one real untagged claim (licence.md:363-366) is tagged.
- **40 references with no stops.** Met, unchanged: 41 references, 243 pictures, none failed. The fetch width is now
  held by a test.

## Late notes

Read at the start, at each append to my notes, and before this report: LN6 to LN12. No row was added.
- **LN6, taken.** The names check (`belongs.py`) that holds the hero's word and the real man's names now has its
  whole-word rule and lint rules under test.
- **LN7, taken.** No number of the hundred-day example moved. Nothing in this round touched it.
- **LN8, not mine.** It is placed at T2. Nothing in this fix touches the goal.
- **LN9, taken.** The SCP and format research it rests on is unchanged, apart from one citation fixed (R57).
- **LN10, taken.** The real man's channels list (format-5), which every ability name is checked against, now cites a
  source that names Beast Animations.
- **LN11, not mine.** It is placed at T2. Nothing in this fix touches the tone.
- **LN12, taken.**
  - (1) The belongs list's citation is fixed and its check rules are tested.
  - (2) `entries.py check` must list an unsettled entry, and the `_image`, footer and revision-before rules that
    decide an entry's use are tested.
  - (3) and (4) are unchanged.

## Decisions

- **The tail rule lists any sentence after a later stop, with an abbreviation list.**
  - Alternative: the verifier's bare rule, where any stop ends a sentence.
  - Evidence: on today's research both rules list the same two blocks. Without the list, "[read R2], p. 206" would
    be listed as a tail.
  - Overrule: delete `_ABBREVIATION` in `tools/readers.py` and the "L" case in the test.
- **format.md's tag legend is tagged at its end, not exempted.**
  - Alternative: teach the tail rule to skip a legend.
  - Evidence: moving one bracket keeps the rule simple and changes no words.
  - Overrule: restore the line and add a legend exemption.
- **genre R47 was tightened, though the verifier filed it as no finding.**
  - Alternative: leave "won by escorting captives out or damaging SCPs" as it was.
  - Evidence: the wikitext gives damage tickets to the task force only.
  - Overrule: revert genre.md:346.

## Done and open

Done:
- All five findings fixed at their cause. Findings 1 and 5: tests added. Finding 2: the rule rewritten and tested.
  Findings 3 and 4: the research's text and citations fixed.
- genre R47's claim made exact.
- Each new test fails when its rule is broken. The research's checks all pass.

Open:
- T1's stage end fails `pnpm game` in the words lane until the shell's packages are installed there. This waits on the
  harness (`T1-lane-deps`, `T1-lane-switch`). It is the base's problem, not this round's.
- The other asks from round 1 (`T1-tools`, `T1-census-holders`, `T1-notice`, `T1-refs`, `T1-ln12-rows`,
  `T1-entries-check`, `T1-credits`) are unchanged.
