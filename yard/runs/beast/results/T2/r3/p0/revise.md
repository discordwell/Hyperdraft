# T2 r3 p0 revise: the story against the referee's five findings

The five findings of round 2's referee are answered in the bible, the synthesis and the screen marks together, and
nothing else changed (LN15). The hook, the title and the villain stand; `game.json` and the voice page are untouched.
The gate passes in the lane: `pnpm yard check --stage T2 --game beast`, 16 of 16, the four gates among them. The work
is in the gameplay lane (branch `yard/beast/T2`), uncommitted, for the stage's end: four changed files, nothing
untracked.

## What changed, finding by finding

| # | The referee's finding | What changed | Where |
|---|---|---|---|
| 1 | Four closes say the optional step was done (B5.14-pieces) | Each close is true whether or not the run takes the step, and leaves the step to do. The rule is said once in section 7. The count of four hundred and twelve goes: the count is the step now | Bible: `a1-drains`, `a2-overtime`, `a2-lab`, `a2-white-room`. Synthesis 7, 7.1, 7.2, 7.6, 11, 12 |
| 2 | The Beast's camera is gone, and nothing says so (LN6, LN9) | The camera is in a picture. A Site security camera sits in the corner of his cell; he grins up at it in the first picture and says "Day one" to it in the last. No line changed. Section 13 gains five rows, each with its path to overrule: the camera, fork 8.19 (no screen through a lens), fork 8.11 (who tells the run), fork 8.12 (how often he talks) and the staff in the shelters | Synthesis 1, 4, 8, 9, 11, 12, 13, 15. `screens.json`: Top bar. Bible: two comments |
| 3 | Two cells in sight of the gate | "Cage" for "cell" in both closes | Bible: `a3-mid`, `a3-gatehouse`. Synthesis 7.3 |
| 4 | A path to overrule asks a line to carry a fact | *Shut Out*'s row now says Ruth is in *Cell One* again, and that what she says is the writer's | Synthesis 13 |
| 5 | "A trade" or "a visit" | "A visit to Nan" everywhere. 6.2 says once that a look costs the outing though she charges nothing. The word's two other uses, as a bargain, are reworded so it means one thing | Synthesis: one page, 6.1, 6.2, 9, 13. `screens.json`: Merchant |

In the bible: six closes reworded, three comments, and *The White Room* no longer carries the chalk, since its words
no longer say it. All 317 of its strings are in the synthesis word for word.

**`## On one page`** changes by one phrase: "a visit to Nan" for "a trade". The rest holds as written.

## The lines as they now read

| Piece | Way out | Its optional step |
|---|---|---|
| *The Drains* | "They all go into one cage, and not one of them will keep still." | Count every one of them |
| *Overtime* | "Every one of them gets a cell, and goes on working in it." | Give every one of them a prize |
| *Lab Four* | "Every one of them has a cell of its own, and is hiding at the back of it." | Give each of them a nicer cell than the lab did |
| *The White Room* | "You shut the door for it. It still has one day to go." | Give it its hundredth day |
| *First One Out* | "It goes into a cage with a view of the gate." | |
| *The Gatehouse* | "The guards are in cages. From there they can see who is holding the gate." | Drink their tea while it's hot |

I read each aloud beside its way in and its step. I have read the plans, so this is no cold read.

## The camera, and the four choices beside it

- **The camera.** He plays to the Site's own cameras. He has no camera, show or audience of his own. To overrule:
  give him his own, on a tripod in the first picture, with lines said to it.
- **Fork 8.19, for T6.** No screen is drawn through a camera: no viewfinder frame, recording mark or feed. The Top
  bar's mark says so for every screen.
- **Fork 8.11.** A narrator who says "you" tells the run the way the Beast sees it, and the Site's voices play it
  straight.
- **Fork 8.12.** The Beast speaks 34 of the bible's 195 lines: 26 in scenes every run sees, 8 in pieces a run may not
  meet.
- **The shelters.** The two hundred staff stay behind the shelter doors the Director shut, each with his mark.

## Tests

Two new tests in `yard/games/beast/test/story.test.ts`, under "a way out":

| Test | Holds | Fails without the fix |
|---|---|---|
| never says its optional step was done | finding 1, the four closes by key | yes, on round 2's bible: all four closes listed |
| puts no cell in sight of the gate | finding 3 | yes, on round 2's bible: both closes listed |

The first test holds the four closes the referee named, not every close. No rule I tried tells a close that claims
its step from one that shares a plain noun with it (*The Gym*'s "its count", *The Filing Room*'s "every drawer").
Findings 2, 4 and 5 are sentences in a document. No test holds them.

## Checked

- **The gate**, in the lane, with `--runs` set to my scratch folder: 16 of 16. 53 cases, 65 scenes over 1,000 sampled
  runs, 27 optional steps, 6 dated mentions. The hook's word is named 5 times, where it was 6.
- **The game's tests**: 14 of 14. `tsc` on the game's project is clean.
- **Names**: the shared `belongs.py check` and the game's `entries.py check` exit 0 on the six files. Both found the
  names on a planted line. The names tool caught the real man's name in a row I had quoted from the owner; the row
  now says "the video host".
- **Every bible string** is in the synthesis, by script: 317 read, none missing.
- **The board as built**, read for finding 5: `openFence` in `packages/core/src/run/fence.ts` spends the outing when
  the shop opens, before anything is bought.

## Late notes

LN6 to LN15, ten rows, read at the start, at each append to my notes and before finishing. LN15 was added after the
brief was written; nothing changed while I worked.

| Row | | How |
|---|---|---|
| LN6 | taken | Kept. The camera is in the first picture, and the choice is in section 13 with its path to overrule |
| LN7 | taken | Kept: the dated comment heads the bible, untouched |
| LN8 | taken | Kept. The shelters' half of the reading is in section 13 now. Two yard closes say "cage" |
| LN9 | taken | Kept. The camera, the telling and how much he talks are listed for the owner in section 13 |
| LN10 | taken | Kept. Section 12's formats still hold; two say the format is the piece's optional step |
| LN11 | taken | Kept. The four new closes are the narrator's, told the Beast's way; the voice page is untouched |
| LN12 | taken | (1): both names tools pass, and the camera is the Site's, with no viewfinder or views count. (2) to (4) kept |
| LN13 | not mine | The mechanic drafts' routes: T3 |
| LN14 | not mine | The mechanic module's scales member: T4 |
| LN15 | taken | The work is the five findings and nothing else. The harness test it names is not the story's |

## Asks

None filed. Open from earlier rounds, and none blocks this stage: `T2-entry-titles`, `T2-intro-pictures`,
`T2-lane-verdict`.

## Decisions

| What | The alternative | Why | To overrule |
|---|---|---|---|
| The camera goes into a picture | Drop the clause in section 1, as the finding also allows | The owner's Beast is a reference to a video host, four of five drafts gave him a camera, and the research's own frame has him filming. The Site's camera costs no line and stays clear of the three copy checks | Cut the camera from section 8's first picture and last panel and the clause from section 1; section 13's row then says he plays to no camera |
| The camera is the Site's, not his own | A camera in his hand or on a tripod | His own camera needs viewers and a show, which is a bigger change than a finding asks for, and it is the owner's to choose at the stop | Section 13's row gives the path |
| The count of four hundred and twelve is cut | Keep the number in the close as a guess | A close that gives the number has counted. The step is the count now | Reword `a1-drains` in the bible and section 7.1 |
| The first test holds four closes by key | A rule over every close | Every rule I tried failed closes the referee passed | Add a piece's key and its claiming words to the test's list |
| The gate ran with `--runs` to scratch | The brief's bare command | The bare command leaves a verdict file in the lane, which failed round 1's gate (`T2-lane-verdict`, open) | Run the bare command and move the file out after |
| "Trade" as a bargain is reworded too | Leave the two uses in 6.1 and 13 | Finding 5 asks for one word; a second sense of the old word invites the same doubt | Restore the two phrases |

## Done

- All five findings answered in the bible, the synthesis and the screen marks, which agree.
- Section 13 offers the owner the two readings it lacked (the shelters, the camera) and the three forks settled in
  silence (8.11, 8.12, 8.19).
- Two tests. The gate, the game's tests, the type check and the names tools pass.

## Open

- A cold read by seated readers: T7's. The six reworded closes have been read aloud by me only.
- The camera is words until T6 draws it.
- *The Last One in Lab Four* says one "got away" after *Lab Four*'s close gives every one a cell. The base has it,
  and no finding names it.
- `T2-entry-titles`, `T2-intro-pictures` and `T2-lane-verdict`, as before.

## Not done

- The whole-game loop: it is the integrator's.
- Nothing is committed.
- The voice page and `game.json` were not changed: no finding names them.
- No new web search of the title: it did not change.
