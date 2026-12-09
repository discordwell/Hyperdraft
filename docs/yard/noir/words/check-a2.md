# Check A2: the re-key step

The independent check of the re-key step on `yard-words` (`yard/tools/words/rekey.ts`, `rekey-plan.ts`, `rekey.test.ts`, `section-file.ts`; commits de62c3aa3 to f4b9fad0b, reported in `notes/rekey-report.md`). The checker did not build it. Working notes: `notes/rekey-check.md`. Every merged or applied tree below was a scratch worktree, removed at the end; nothing of the merge is on this branch.

## Verdict

The re-key step does what its report says. On `origin/yard-story` merged with this branch it gives the builder's numbers exactly. Git's own diff, an oracle the tool never reads, puts each of its 284 follows on the line the tool chose, and no settled entry sits on a look-alike. Two plants made it guess: a copy set on the line its string stood at, and a plan line built with one word changed. Both are now listed. `join.ts --check` passed 9 of the 26 entries the step lists, and now names them. The real merge's results do not change.

**Can the words build run on the merged trunk? Yes, but not unattended.** The tools run end to end on the merge, and what they write is right. The first thing that will go wrong is the gate before the apply. `join.ts --check` fails with 82 problems: the 26 entries the re-key step cannot place, and 56 strings yard-story added that no entry holds. A person has to settle these first.

Seventeen of the 26 are yard-story's copies. It now sets the intro's painted words twice (`set-words.ts`, for Act 3's opening) and the office's labels twice (`Office.tsx`, shut and open). Text cannot tell the original from the copy. Git's diff places 15 of the 17.

If the builder applies before settling them, as the report's measurement did, `apply.ts` skips those entries without a word: `words.json` drops an entry whose key the census no longer reads. Act 1's intro panel 4 then still has "WITNESS" painted under Ida's X where the table has «Witness: A. Sloane, Fourth Pct.».

## 1. The proof, repeated

f4b9fad0b merged with `origin/yard-story` at 7b4610433, three commits past the builder's aea90d15b (two test timeouts and a report). The three conflicts were taken as both sides, as `rekey-report.md` gives them. The report's own commands were run from `yard/`:

| Step | Builder (aea90d15b) | Here (7b4610433) |
|---|---|---|
| `census.ts` | 3,452 rows | 3,452 |
| `rekey.ts --dry-run`: settled, followed, plan lines, retired, done, listed, unheld | 2,354, 284, 22, 5, 5, 26, 56 | the same |
| `rekey.ts`; run again | 306 renamed, 5 retired; nothing | the same |
| `join.ts --check` | 73 | 73 (82 with this check's fix) |
| `apply.ts --check`; `apply.ts` | 600, 116, 2 unplaced, 4 moved; 128 files | the same |
| `census.ts`, `rekey.ts` after the apply | 3,336; 2 followed, 2 retired | the same |
| Checks after the apply: census, sections, join, apply; a second apply | pass, pass, 73, 6; no file | the same |
| Fast gameplay tests after the apply | 66 failed | 65 failed, 3,956 passed (the carbon test's list taken by hand, below) |

**Against git's diff.** Each moved file key was mapped through `git diff` from f4b9fad0b to the merge (histogram, then myers and patience; all three agree):

- Of the 284 follows, git maps 272 old lines to exactly the line the tool chose.
- The other 12 sit on lines git sees as edited. The edits were a font size, a `shut` prop, and a template title put before the string on the same line. Each was read: the same string, at the right string index.
- The check then covered every file-key entry in the table (964):
  - 929: git and the table agree.
  - 20: on edited lines, each read.
  - 15: git says the line moved and the entry stayed. All 15 are among the 26 listed.
- On the content side, 2,316 rows are unchanged. No content entry moved; only plan lines were matched.

**Read where they stand (31).** Each of these was read in the source, and each is the string its entry was written for:

- Client: `Office.tsx` :431, :439, :374; `Over.tsx` :195, :201, :234:2; `RunBar.tsx` :152:2, :167; `LeadCard.tsx` :233, :249:2; `symbols.ts` :508 and :509 (the twin "A relic" name and title, paired in order), :576:3; `District.tsx` :125; `CityMap.tsx` :308; `CaseCard.tsx` :42, :27:2; `Study.tsx` :43; `Rest.tsx` :63; `App.tsx` :184; `store.ts` :1132; `cues.ts` :101; `band.ts` :248.
- Shared lines: `observe.ts` :761, :787; `narrate.ts` :481, :508.
- Content: the closing of Act 1's panel 3; Act 2's opening panel 1; Act 3's opening panel 3, both speakers; the day-off lines; Act 3's call; the two optional steps.

The day-off line that stood in both Act 2 and Act 3 ("Doc lent me a slab...") was retired in each act to that act's own plan line.

## 2. Breaks

Each plant went into a scratch worktree at f4b9fad0b; C2 went onto the merge before its re-key. Each was followed by `census.ts` and `rekey.ts --dry-run`.

| Plant | Before | After the fix |
|---|---|---|
| A1. `LeadCard.tsx`: a comment, then a new Fact with the same tooltip line as Goes cold's, added above it | listed: "its text stands at 2 keys of its file, for 1 entry" | the same |
| A2. The same Fact with no comment, so the copy lands on the old key `:230:2` | **not listed**: the entry stays on the copy, and its own string (`:231:2`) is only "no entry", for a writer to word afresh. The table's «comes off the map» goes to the look-alike. | listed: "its text also stands at `:231:2`, which no entry holds..." |
| B1. "more days" as "days more", where it stands | listed | the same |
| B2. The same, with two lines added above | listed, and the two strings above it in the chain are listed behind it | the same |
| B3. `symbols.ts`'s "A relic" twins, the title recased and the lines moved | both listed | the same |
| C1. The plan's Act 2 Rest line built over the cut's key, "came up" as "came down" | the cut listed; the plan entry left planned, not named | both listed, the plan entry with the built line |
| C2. Closing Act 1's panel 3 built as "...never read a one." | **not listed**: the plan entry stays planned, so the table's decision («I signed the Ragman's papers for two years and never read one.») is on no string; the built line is only "no entry" | the plan entry listed with the built line and its key |
| D1. `run/Rest.tsx` renamed `RestDay.tsx` | all 6 listed: "its text stands outside its file at `RestDay.tsx:…`" | the same |
| D3. `protocol/src/narrate.ts` renamed | the census throws; `rekey.ts` refuses ("run census first") | the same |

A stale census was also tried: `rekey.ts` refuses it.

## 3. Act 1's first screens after the apply

The table was applied on the merge. The strings of `first-run.new.md` screens 1 to 11 were then read in the source, where they stand, against that page and `owner-lines.md`.

Every line the two pages quote stands as quoted. That covers:

- the title screen and the new-run screen;
- Ida's three panel lines (`channels.ts:35` to `:37`);
- ACT ONE;
- the case's name, the landlady's line and the steps;
- the starter cards' names;
- END TURN and the three pencil notes;
- the landlady's close.

These are not in the game yet:

- **`new:` strings that no unit has placed**: Augie's "I read her all of it but my name." on panel 4, and the paper's «OCT. 1921» and «Ida Pruitt, her mark».
- **Strings still shown that the pages do not have**, each waiting on the unit `apply.ts` names:
  - W3: the black line, panel 1's line, and "On Account" on the act card.
  - W10: the new-run screen's quotation, its heading, and "A death starts the whole run again."
- **The painted words in `set-words.ts`**: panel 2's paper still reads "IDA PRUITT, HER X MARK / WITNESS A. SLOANE, FOURTH PCT." (the table cuts it), and panel 4 reads "WITNESS" (the table rewrites it). These entries are among the 26 listed, so the apply never saw them.
- **`INTRO_VERSION`** is still 2. This is a step done by hand, and it is now checked (below).

## 4. The owner's line, put back

`noirStory.intro[1].line` was set to "Read me this carbon. Bring my Dot home." on the applied merge. This was done after the step by hand that takes W1's strings off the carbon test's list. `apply.ts` had rewritten those strings in the test to their new texts, so the test's "waits only on strings the table rewrites without it" failed first.

| Check | With the owner's line | With "Read me this paper. Bring my Dot home." |
|---|---|---|
| `census.ts --check`, `census.ts sections --check` | fail (stale, as for any change) | fail (stale) |
| `join.ts --check` | fails: "noirStory.intro[1].line: the census shows neither its old text nor its new" | fails, the same |
| `apply.ts --check` | fails: 5 moved (was 4) | fails, the same |
| `rekey.ts` | lists it | lists it |
| `vocab-text.test.ts`, the carbon test | fails: "noirStory.intro.1.line: Read me this carbon. Bring my Dot home." | passes |
| Fast gameplay tests (against 3,956 passed and 65 failed on the same tree without it) | 66 failed; the one new failure is the carbon test | not run; the carbon test passes |
| The words tools' tests | pass | pass |

Nothing in `pnpm game` or the vitest projects runs `join.ts --check` or `apply.ts --check`. Once W1 lands, the loops guard the game's words only through the carbon ban: the second plant passes every test.

## Changed on yard-words

- c5da0395c `rekey-plan.ts`, `rekey.test.ts`, BUILD-WORDS W1. The re-key step now lists two cases it used to guess:
  - a settled entry whose words a string no entry holds also shows in its scope (A2);
  - a plan line still planned while a built string of its scope reads within a word or two of it (C1, C2).

  The new tests fail on f4b9fad0b's rules and pass now (64). One old test changed: a free "Fire" beside a settled "Fire" now lists the settled entry too, since either may be the copy. On the real merge, before and after the apply, the listing is unchanged at 26.
- f15a6741e `client/test/run/intro-version.test.ts`. The panels' words are pinned to `INTRO_VERSION` as a hash: a quoted line would be rewritten by `apply.ts`, follow the new words, and never fail. Missing the raise would leave the owner's profile, at version 2, never seeing the rewritten panels; BRIEF 5.17 already had that failure once. The test passes at this head. On the applied merge it fails, and its message says to raise the version and record the hash.
- cb38f98ca `join.ts`. `--check` now names every entry `planRekey` lists. Before, a cut whose key was gone passed as done even while its string stood at a key no entry held: seven of `set-words.ts`'s painted words, `Office.tsx:123` and `Over.tsx:50`. The merge now gives 82 problems; this head still passes.

At this head: `census.ts --check`, `census.ts sections --check` and `join.ts --check` pass, and `rekey.ts --dry-run` plans nothing. The words tools' tests pass (64), as do `vocab-text.test.ts` (110), `intro-version.test.ts` (9), and `tsc -p tools/words` and `tsc -p packages/client`. The client suite has the 8 failures it had at f4b9fad0b, all from the missing `loops/frames.jsonl`.

## Open (large)

1. **Follow file keys by git's diff, not text alone.** The table could record the commit it was last current at, and `rekey.ts` would map each file key through `git diff` from there. On this merge git agreed with every one of the tool's 284 decisions, and it would place 15 of the 26 listed (`set-words.ts` 9, `Office.tsx` 6; `:278` and `:278:2` are on an edited line). It would also settle the A2 case without a person.
2. **Nothing in the loops keeps the game's words equal to the table after W1.** Section 4 shows this. Running `join.ts --check` in ctest would make every branch that changes a string regenerate the census. That is a choice for the maintainer.
3. **B2's cascade.** One reworded string holds up every string above it in a chain shift, each listed "a person settles ... first". This is noisy, not wrong.
4. **Short plan lines.** The near test ignores lines under four words, so a three-word plan line built with one word changed is only "no entry", as before.
5. **The merge's own red test.** The anchor's "the-boss" example fails in the merged engine before any word moves (`checkCleared`, changed on both sides). It is the merge's to settle, not W1's.
