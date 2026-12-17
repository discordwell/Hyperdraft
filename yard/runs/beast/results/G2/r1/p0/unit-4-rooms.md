# G2 r1 p0, unit 4 `rooms`: the pages between fights on the whole screen list

Lane: the graphics lane of beast, on the architect's contract. Paths written: `yard/games/beast/client/views.tsx`,
`yard/games/beast/client/test/run-pages.test.tsx`, `yard/games/beast/client/test/rooms.test.tsx` (new). The other two
test files of the unit (`removal-ends`, `rest-seen`) needed no change. Notes: `run/notes/G2-r1p0-unit-4-rooms.md`.
Nothing is committed. No change to `shape.tsx` is asked.

## What was built

All in `views.tsx`.

| Screen-list line | Built |
|---|---|
| Boss relic choice | The heading names the boss's room: "The Counting Man's room: pick a trophy" (`rewardHeading`, the case just won, else the plan's last stop). Three `ThingOffer`s. The leave is a plain control with a tooltip: "LEAVE THEM" where more than one trophy is offered, as the engine's own name says, and "Take no trophy, and go on." behind it. |
| Rest site | While Ruth is held (`ruthHeld`), Ruth's page carries his own reading, `ART.reading`, as a picture with its words behind its hover (`Reading`, `HELD_TIP`). The cards are the same. The Rest room's choice says he reads it himself (`offerWords(..., held)`). |
| Merchant | At Act 2's first hatch, Nan's line from the bible's Act 2 home scene, as written: "Prices have gone up, dear. There's a breach on." (`nanSays`). It is said once an act, at the first Shop room. The prices are the observation's. |
| Death and victory | A won run plays its last act's ending as the observation gives it (Day One on the fixture). Each picture's lines are split into captions of at most 12 words, at most three to a page (`pagesOfPicture`). With no ending (the pack's one act), it plays `a1-close` as before. Then the end card (`ART.endCard`), with NEXT VIDEO (the new-run page) and TITLE SCREEN. A lost run stops before any end card. The last page of either ending pins up the run's block (grid.tsx `BlockCard`: each cell behind its door, with its days). On a won run, the end card shows the gate's mark with how many things from walked-past hard rooms were caught there (`caughtAtGate`). The tooltip names them. No score. |
| Deck view | Sorted by name, then by tier (`deckGroups`). A "Made better" toggle with a tooltip, drawn only where some card has a raised face. Grouped by card and tier only, so no copy is marked for its pile or a shuffle (B5.15). |
| Card reward and the rest | Every card these pages draw is wrapped in `RaisedFace`: reward, shop, take-out row, taken-out row, Ruth's page and the deck drawer. |

The pages read content through `gameAt`: the opening's words, the forfeit's fight ahead, the shop's removal and kept
cards, the boss's room, the first hatch, and the gate.

## Verification

- Both client typechecks are clean in the lane and in a scratch copy: `client/tsconfig.json` and `client/test/tsconfig.json`.
- In the live lane, my four test files pass: 74 of 74.
- The whole client suite passes in a scratch copy of the tree: 314 of 314 in 23 files, 29 s. The copy is HEAD, plus the
  architect's contract and stubs, plus my paths. The live lane was broken for a while by a neighbour's half-written
  `art.tsx`, so the whole suite was run on the copy instead.
- `test/rooms.test.tsx` holds 18 tests and takes about 1.5 s. Each new rule was mutated once, and its test failed:
  RaisedFace round a card, the boss's close line, the sort, Nan's line, the caption split, and the steady rows.
- A probe on the fixtures unit's work (scratch `probe/`):
  - `caughtAtGate` names 0, 1 and 2 things for 0, 1 and 2 hard rooms walked past (`atAct(s, 3, walked)`).
  - Day One's 7 panels make 11 pages plus the end card. Each page has at most 22 words of story.
- Words at rest, estimated from T7's cached facts and the bible. The walker has not read them; that is the integrator's
  loop.

  | Page | Words | Budget |
  |---|---|---|
  | Act 2's first hatch | about 38 | 40 |
  | Boss trophies | about 21 | 30 |
  | End card | about 15 | 30 |
  | Day One's first page | 22 story words plus the dress | 30 |

## For the other units and the integrator

- **frames.** `ending-day-one` opens at `scene-past:0`. `ending-card` opens at
  `scene-past:<endingPagesOf(obs).length - 1>`, which is 11 on the fixture's Day One.
- **frames.** The `endingPages` named in comments in `facts.tsx` and `test/facts.test.tsx` is now `endingPagesOf`.
- **run.** In `grid.tsx`, `eitherSays` still says "Ruth makes ... of your cards better" in the plan's Rest-room tooltip
  while she is held.
- **fight.** With `shown`, `RaisedFace` draws a face with its rules. At the deck drawer's 96 to 104 px, that is the cut
  that T7 r1 p1 found. The deck drawer draws its raised faces itself, small, with their rules behind the hover.
  `RaisedFace` still wraps every card that is not turned.
- **integrator.** `pnpm gfx --game beast`, `pnpm gfx:input --game beast`, then the gate.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| No close line over a boss's trophies. It stays over the boss's card reward, which comes next. | The close over the trophies too | The Counting Man's close (19 words), the room heading and three trophies come to about 40 words. The reward page's budget is 30. Core rewards.ts offers the boss's relic first. | `Reward`'s `close` |
| LEAVE THEM wherever more than one trophy is offered | LEAVE IT everywhere | The engine names it "leave them". T7's cold-read list showed LEAVE IT with a "Leave them" tooltip over Nan's three things. | `nameOf` |
| Nan's line once an act, at the first Shop room. Its text comes from the a2-home scene, because the bible's `strings` hold no line of hers. | Every hatch of the act, or none | Story 6.4: "Her prices go up in Act 2: 'There's a breach on.'" | `NAN_SAYS`, `firstHatch` |
| The end card offers NEXT VIDEO (the new-run page) beside TITLE SCREEN. A loss gets no end card. | An end card under both endings | Story 8: the loss stops "before its end". screens.json: the end card "offers the next one". | `endingPagesOf` |
| The run's block on the last page is the plan page's index card, pinned at the picture's top right. "Locked up: 6, in 3 cells" is dropped. | A strip of doors under the picture, or keeping the line | L60: the line named what the doors show. `BlockCard` is the block's one drawing. | `PinnedBlock` |
| The content's ending lines become captions of at most 12 words, at most three to a page (dress.tsx `captionsOf`, `CAPTION_LINES`). Every page keeps the rows of the fullest page. | One page for each content panel | `screen.dress` checks captions on the ending page. Day One's first line has 20 words. | `pagesOfPicture` |
| The deck is sorted by name, then tier | By kind or cost | screens.json says "sorted". A sort by name can reveal nothing about the draw. | `deckGroups` |
| Turned raised faces in the deck drawer are drawn small by `views.tsx` | `RaisedFace shown` | T7 r1 p1: rules drawn at this width were cut | `SmallFace` |
| Ruth held: his reading is a picture band over Ruth's page, with its words behind its hover. The heading is unchanged. | A backdrop behind the cards | Cards over a busy picture read worse. No words are added at rest. | `Reading`, `readingSize` |

## Asks

None filed. Nothing in this unit waits on another lane or on the shell.

## Done, and open

**Done:** boss trophies, Ruth held, Nan's Act 2 line, the ending (Day One or Act 1's close, end card, the pinned
block, the gate's catch), the sorted deck drawer with its toggle, `RaisedFace` on every card, reads through `gameAt`,
and the tests above.

**Open:**

- The Rest-room tooltip in `grid.tsx` still names Ruth while she is held (the run unit's path).
- The words at rest of the new pages are estimated, not walked (the integrator's loop).
- A sentence-per-caption split can make short captions, such as "Come on." (dress.tsx `captionsOf`, the run unit's).
- The whole-game loop, the gate and the lookers' pass are not run here.
