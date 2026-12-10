# T2 r2 p0 revise: the story against the referee's ten findings

The story is revised in the bible, the synthesis, the voice page and the screen marks together. The hook, the title
and the villain stand: no fault names them, and `game.json` is untouched. The gate passes again in the lane:
`pnpm yard check --stage T2 --game beast`, 14 of 14, the four gates among them. The work is in the gameplay lane
(branch `yard/beast/T2`), uncommitted, for the stage's end: five changed files and nothing untracked.

## Why round 1 failed its gate

Every story check passed. The one fault was `run.stage-end`, `lane.dirty`, on
`yard/runs/beast/verdicts/T2.json` in the lane. That file is written by `pnpm yard check` itself when a seat runs it in
the lane, as every T2 brief asks. Nobody commits it, so the stage's end refused. The trunk now tracks the same path, so
the stray copy would also have stopped the trunk's merge into the lane.

- I ran the gate, then moved the lane's copy to my scratch folder. The trunk's verdict is untouched.
- The cause is the harness's. Ask `T2-lane-verdict` says what happened and three ways to stop it. `yard check` already
  takes `--runs <dir>`.

## What changed, finding by finding

| # | The referee's finding | What changed | Where |
|---|---|---|---|
| 1 | Home "costs nothing", yet the board as built ends the day on a rest, a raised card or a trade (L80 partly met) | A use of home is an outing, taken in place of a door in reach, one service a visit. Walking down is free. How many an act is A1's. 6.4 now gives the reference's reason for scarce rest and what makes it scarce here | Synthesis: one page, 6.1, 6.2, 6.4, 9, 11, 13, 15. `screens.json`: Rest site, Merchant |
| 2 | The Counting Man's look is the outline of the wiki's shy entry (LN12 (2) partly met) | It is big and stooped and counts with its face to the wall and its forehead on its arm, as a child does. Three lines reworded. Section 10 says how it differs, and holds the Porter against the wiki's old man the same way | Bible: `a1-call`, `a1-boss` (way in and out). Synthesis: 3, 7.1, 8, 10, 13, 15 |
| 3 | `a1-close`: "He has been through it already." | "The Porter has been through it already." | Bible, synthesis 8 |
| 4 | `a2-call`: the Porter tells the Director what her own key does | "I'll hold the gate for them myself, Director. The shutters I leave to you." Act 2's opening picture gains a steel shutter over the lift, so the word is seen before it is said. The fact `boss-2.tie` no longer names the key; the late scene shows it | Bible, synthesis 3, 7.2, 8; voice page (a wrong line) |
| 5 | Act 1 opens heavy: two home scenes back to back before the first choice of a door (L14 partly met) | *Cell One* is the one home scene before the first door. *Shut Out* plays after that door, at day 3. Ruth's line that said who Nan is goes, since she is not back yet. Between the first fight and the first door: 11 lines and 132 words before, 5 lines and 61 words now | Bible: the two scenes' days, one line cut. Synthesis: 3, 4, 6.2, 7.1, 13, 14, 15 |
| 6 | *The Fence* is the first game's shop (row `house-8`, read by eye only) | The piece is *Over the Fence*. Section 10 says the 105 rows no tool reads were read, and which two bear on a name | Bible, synthesis 7.3, 10 |
| 7 | The voice page says nobody but the Beast jokes; Nan, Gus and the narration do | The page says the Site's own voice never jokes, the jokes are the Beast's and the narrator's, and Nan and Gus are dry. It also names the one kept line that says what a class word means | Voice page, synthesis 5.3 |
| 8 | Reading 6 was not on the page | 5.4 says it: the breach of the whole Site is the premise and the genre's own, and no rule frees every cage at once | Synthesis 5.4, 13 |
| 9 | "his" for the Counting Man; four closes on one pattern | "its", in the new close. *Two Guards* and *The Guard Post* have plain closes. The rats and the dogs keep theirs: they are two acts apart | Bible, synthesis 7.1 |
| 10 | The rule "is how he cages the Foundation", but guards are caged before it is read. *Burned Open* has a cell on the office floor | 5.1: a guard who fights needs no rule; the rule is for staff who do not. *Burned Open* is a cage waiting to go down, and 5.1 says every cell is on his block | Synthesis 5.1, 5.3, 7.2, 7.6. Bible: `a2-burned` |

In the bible: nine lines reworded, one line cut, one fact reworded, one title changed and one scene moved. All 317 of
its strings are in the synthesis word for word.

**The referee's readings.** Nine readings depart from a row's plain words. Section 13's tables now hold all nine,
each with its path to overrule: five are added (readings 1, 4, 5, 6 and 7), and readings 2, 3, 8 and 9 were there.
Three choices of this round are added beside them. No reading is changed: each is the owner's to overrule.

**`## On one page`** gains one sentence: home is paid with a door. The rest holds as written.

## The lines as they now read

- The call: "He touches his cap and goes first. Halfway up the block he stops and holds one more door. Something big
  shuffles out of it and puts its face to the wall."
- The first boss, in: "At the end of the block, in the dark, something big with its face to the wall has counted to
  ninety-nine."
- The first boss, out: "The Counting Man puts its face to the wall of its cell and starts again from one, very quietly."
- Act 1's close: "The stair door at the end of the block is standing open. The Porter has been through it already."
- Act 2's call, the Porter: "I'll hold the gate for them myself, Director. The shutters I leave to you."
- *Two Guards*, out: "You shut them both in one cell, and chalk a mark on the door for each of them."
- *The Guard Post*, out: "You give each of them a cell of his own, and one asks if he can keep his helmet on."
- *Burned Open*: "A cage you filled an hour ago has been burned open, and there is nothing left in it. Men in masks are
  walking away." "They go into the cage next to it."

I read each aloud. I have read the plans, so this is no cold read.

## Tests

Four new tests in `yard/games/beast/test/story.test.ts`:

| Test | Holds | Fails without the fix |
|---|---|---|
| the first boss is 'it' in every line that names it | finding 9 | yes, on round 1's bible: "sits in his cell" |
| the first boss is never drawn with its hands over its face | finding 2 | yes, on round 1's bible: two lines |
| the stretch between the first fight and the first door holds one home scene | finding 5 | yes, on round 1's bible: two scenes |
| the stretch gives the keeper no line before she comes back | the new order | yes, on a planted line for Ruth in a day-2 piece |

Findings 1, 3, 4, 6, 7, 8 and 10 are a judgment, a name read by eye or a sentence in a document. No test holds them.

## Checked

- **The gate**, in the lane: 14 of 14. 53 cases, 65 scenes over 1,000 sampled runs, 17 facts, 6 dated mentions (7
  before: the cut line carried one).
- **The game's tests**: 12 of 12. `tsc` on the game's project is clean.
- **Names**: `belongs.py check` and `entries.py check` exit 0 on the six files. Both found every name on a planted line.
- ***Over the Fence*** against the wiki's 10,420 entry titles, from the list the synthesis fetched: the one title with
  the word is entry 2604's, "Not A Fence".
- **The eye rows**: the 105 of 263 rows with no words to match, read against every name. Two bear on one (`house-8`,
  `genre-3`).
- **The board as built**, read for finding 1: `off-duty.ts`, `days.ts`, `fence.ts`. A rest, a raised card and a trade
  each spend the act's count and end the day.

## Late notes

LN6 to LN14, nine rows, read at the start, at each append to my notes and before finishing; unchanged throughout.

| Row | | How |
|---|---|---|
| LN6 | taken | Kept as round 1 met it. The readings on it are listed for the owner in section 13 |
| LN7 | taken | Kept: the dated comment heads the bible. The reading that the run is one night is listed in section 13 |
| LN8 | taken | Kept. 5.4 now says why every door opens at once; the lock reading is listed in section 13 |
| LN9 | taken | Kept as round 1 met it |
| LN10 | taken | Kept: section 12's formats for A3 are untouched |
| LN11 | taken | The voice page now agrees with the bible on who jokes (finding 7) |
| LN12 | taken | (2): the Counting Man's look is its own, and a test bars the old one. (1), (3) and (4) kept; both names checks pass |
| LN13 | not mine | The mechanic drafts' routes: T3 |
| LN14 | not mine | The mechanic module's scales member: T4 |

## Asks

- Filed: `T2-lane-verdict`, to the harness.
- Still open from round 1: `T2-intro-pictures`, `T2-entry-titles`, `T2-census-holders`. None blocks this stage.

## Decisions

| What | The alternative | Why | To overrule |
|---|---|---|---|
| *Shut Out* moves to day 3, after the first door | Keep both home scenes before the first door and trim lines | Trimming took one line and 13 words out of 132. Moving halves the stretch, and the first game already plays home scenes on later days | In the bible set *Cell One* to day 1.8 and *Shut Out* to 1.5, give Ruth a line that says who Nan is, and change the test "holds one home scene" |
| The Counting Man gets a look of its own | Take entry 096 with its credit | The research holds that entry as unsettled and not for the game. What I say of its look is my own knowledge, not the research's | Wait for the research to settle the entry, then credit it |
| Home is paid with a door | Hand the cost to A1 and say nothing | The board as built already charges it, and "tired" at the gate needs it | A1 sets the outings an act allows |
| The Porter is held against the wiki's old man in section 10 | Leave it out: the referee did not raise it | A very old man no wall stops is that entry's outline, and T6 should know what to avoid | Cut the bullet |
| The rats' and the dogs' closes keep their shape | Reword all four | The referee asked for two; these two sit two acts apart, and the rats' count is the joke | Reword either in the bible and the synthesis |
| The lane's stray verdict file was moved to scratch | Leave it for the stage's end | It is what failed round 1, and no seat's path | Copy it back from the scratch folder |

## Done

- All ten findings answered in the bible, the synthesis, the voice page and the screen marks, which agree.
- The three rows the referee marked partly met (L14, L80, LN12 (2)) each have their missing part.
- The six readings the synthesis had not listed are in its table of choices.
- Four tests; the gate, the game's tests and the names checks pass.
- The cause of round 1's failed gate is removed from the lane and asked of the harness.

## Open

- A cold read by seated readers: T7's. The nine reworded lines have been read aloud by me only.
- The look of the Counting Man is words until T6 draws it.
- Names are held to the wiki's titles by hand (`T2-entry-titles`), and looks by eye: no tool holds either.
- `T2-lane-verdict`: until the harness answers it, any seat that runs the gate in a lane leaves the file again.
- `T2-intro-pictures` and `T2-census-holders`, as in round 1.

## Not done

- The whole-game loop: it is the integrator's.
- Nothing is committed.
- No new web search of the title: it did not change.
- The three planted faults of round 1's section 14 were not planted again.
