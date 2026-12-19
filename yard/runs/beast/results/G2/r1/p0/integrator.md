# G2 r1 p0: integrator

Stage G2 (screens on fixtures) of `beast`, round 1. Lane: graphics, on A1's merge `bbff30ec5`. Paths are from the
lane's root. Notes: `run/notes/G2-r1p0-integrator.md`. Scratch: the seat's own (`stage scratch G2 --round r1 --part p0
--seat integrator`).

**In one line.** The architect's contract and the seven units are joined in eight checkpoints, with two checkpoints of
my own mends. Both loops are green on one build. The gate passes 18 of its 21 gate checks and both advisories. The
three that fail stand on open asks to the harness, and every fault of each is one that ask names.

## What was joined

One checkpoint for each result, with its own paths and no catch-all:

| Checkpoint | Unit | Files |
|---|---|---|
| `9e403e285` | architect contract (`client/shape.tsx`) | 1 |
| `fff9e015d` | 1 fixtures | 4 |
| `0d3767963` | 2 fight | 10 |
| `a7fa034c5` | 3 run | 7 |
| `0a411aa10` | 4 rooms | 3 |
| `f63277c50` | 5 history | 5 |
| `f6af8f9e8` | 6 frames | 7 |
| `03280986f` | 7 look | 5 |
| `34e182632` | integrator mends 1 | 6 |
| `a66127700` | integrator mends 2 | 2 |

All paths are under `yard/games/beast/client/`. No unit shrank a tracked file. Before any change of mine, both client
typechecks were clean and the client suite passed 404 of 404 in 28 files (24 s). Now it passes 408 of 408.

The run unit's note on `fight.tsx` reading the pack for the bar's count was already mended by unit fight
(`gameAt(props.o)`).

## The loops, on one build

The last run of both loops is at `a66127700` (client build `b2df3db768cd`).

- **`pnpm gfx --game beast`**: green in 344 s. Typechecks, the shell's tests and the client's suite pass. The frames
  pass draws 160 frames and 176 pictures with none failing. The facts pass reads 160 frames at five sizes and shows 26
  of 26 plants. `script()` takes about 2.6 s a variant (unit frames).
- **`pnpm gfx:input --game beast`**: green. The resize sweep is green on 7 screens with 3 of 3 plants caught. 47 specs
  pass and 11 are skipped. The play spec reaches an ending by gestures alone on seeds 10, 13 and 2.

The first runs were not green. Two frames and two specs failed, and each is mended or asked below.

## Defects mended, each with a regression test that fails without its fix

1. **Nan's Act 2 hatch had 41 words at rest against 40** (`shop-act2`, 1280 to 2560 wide). Nan's line (her name and 9
   words) stands over the shop beside the kept line (10 words). `client/views.tsx` `KEPT_LINE` is now "Greyed cards stay
   in: every deck needs them." (8 words), on every shop page. Test: the frames pass's word budget on `shop-act2`.
2. **The plan said Ruth makes a card better while she is held.** The Rest room's own choice already said he reads her
   book himself. `client/grid.tsx` `doesSays` now says "you read Ruth's book, and make one of your cards better" while
   `ruthHeld`. Test: `client/test/run-pages.test.tsx` "says he reads Ruth's book himself while she is held".
3. **A three-act past video read "SHEET 1 OF 1"**, and its Act 3 sheet named no place and drew the stair at the gate.
   `client/history.tsx` `videoGame` draws a video's plans on the fixture's game where the video reached past the
   pack's acts. Test: `client/test/history.test.tsx` "number a video's sheets by the acts its run had".
4. **The book ran past the drawer's foot** at 1024 by 768 and 1280 by 720. With nine pages, the last two pages' moves
   and class marks were cut (16 `screen.clipping` faults on `book`). `client/history.tsx` `bookFit` fits the pages to
   the box's height: full size where they fit, otherwise shorter and closer. Test: `client/test/history.test.tsx` "stand
   every page of a full book in the drawer at every height of the grid".
5. **Ruth's page cut Duck's rules at 1024 by 768.** With a deck of 23 under his reading, the cards were 72 wide and the
   rules stood 28 px past their box (4 faults on `study-held`). Under `STUDY_WORDS_LEAST` (96, the width at which the
   longest rules fit a tall face), `client/views.tsx` `StudyCard` draws the face as the deck drawer does, with its rules
   behind the hover. The button's tooltip already says what the card is now and what it becomes. Test:
   `client/test/rooms.test.tsx` "draws a crowded page's faces with their rules behind the hover".
6. **The play spec stopped at a Rest room** (input loop). Under A1's rules the expert's route now sleeps before a
   fight. The rested panel's GO ON did not carry `data-move-on`, so the spec pressed the inert END TURN under it and
   timed out. `client/views.tsx` `RestedOver` now marks it `data-move-on="rest-seen"`. Test:
   `client/test/rest-seen.test.tsx` "stands over the fight the run came to, and goes when pressed".

## The gate

`pnpm yard check --stage G2 --game beast` at `a66127700`:

| Check | Kind | Verdict | Faults |
|---|---|---|---|
| `page.every-card-renders`, `page.says-true`, `parity.screen-list` | gate | pass | |
| `screen.clipping` | gate | fail | 46, every one `screen.name-cut` |
| `screen.glyphs` | gate | fail | 5, Starstruck on `marks` (LN399) |
| `screen.installed-card-seen` | gate | fail | 85, every one on a `moment:` frame (LN401) |
| `screen.hand-veiled` | gate | pass | LN400 mended by unit fight; the least card in reach shows 0.57 |
| `screen.words-at-rest-fight` | gate | pass | the most is 25 against 30 (LN402) |
| `screen.figure-size` | gate | pass | the least tallest figure is 36.7% of its screen |
| `screen.resize-sweep` | gate | pass | 7 screens, on this build |
| the other 12 gate checks | gate | pass | |
| `screen.covered`, `screen.words-at-rest` | advisory | pass | |

**`screen.clipping`.** The 46 faults are on `seam-1-2*`, `seam-2-3*`, `scene-a3-*`, `study-held`, `deck-raised` and
`shop-act2`. Each card name was measured in the browser (scratch `probe/name-probe.ts`). In every case the name's
`scrollWidth` is its `clientWidth` plus 1, so the shell's card fit does not step down. Its words run 1.05 to 1.28 px
past the box, and the walker counts more than 1 px as cut. This is ask `T7-name-slack` (harness,
`yard/packages/shell/src/ui/card/Card.tsx`), which is open. The new frames hold larger decks with names drawn raised,
so they reach the class more often than Act 1's frames did.

## The carried rows

- **LN399** stands. The words state Starstruck as on or off (LN229), and the chip carries `shown: "none"`. Ask
  `T7-onoff-starstruck` (harness) is open.
- **LN400** is taken. Unit fight mended it at the cause: the hand's kept places now carry the session, and a picked
  spine rises in its slot. `screen.hand-veiled` passes.
- **LN401** stands. All 85 faults are on the 17 frames tagged `moment:` (`run-in`, `encounter-*-scare-*`). None is on
  another frame. Ask `T7-moment-installed` (harness) is open.
- **LN402** passes the check. `fight-hand-7` holds four-word names. A hand holding "A Prize Nobody Asked For" would fail
  it, and ask `T7-name-five` (gameplay) is open.

## Findings for the fixer

1. **The rest race** (input loop, `rest.spec` at 1024 by 768, Light). It failed both runs of the first input loop and
   passed the last. A probe failed 2 of 4 runs, all on the fixture's Director room (scratch `probe/rest-probe-director.ts`).
   There, e1's plate went visible at 986 ms, the page reported rest at 1119 ms, and the fade ended at 1153 ms. The stage
   times the fade from its tell (`ARRIVE_FADE_MS` + 34 ms), and the page committed the presence about 60 ms after the
   tell. Filed as ask `G2-rest-fade` (harness, `yard/packages/shell/src/stage/app.ts`).
2. **The front gate with three or more hard rooms walked past** has no fight a player wins, and at 1024 it cannot be
   read. Day One is reached only through a gate entered from Act 3's plan with two walked past (units fixtures, fight
   and frames; asks `G2-gate-crowd` and `G2-gate-row`, gameplay).
3. **The bar reads "ACT 2: THE OFFICES" while Act 1's closing plays** (`seam-1-2`, the first pictures). The step's
   observation is already in Act 2. The closing's pictures should stand under Act 1's chapter.
4. **SCP-3125's smudge on his lens is not drawn in a fight** (packet rule (c): "a fight, the plan, home"). Unit look draws
   it in the scenes only.
5. **No caption stands over the fixture's fights in Acts 2 and 3**, because `client/dress.tsx` `FIGHT_LINES` reads Act 1's
   pieces (unit run).
6. **A reload on an act's first day states a seam it does not draw** (ask `G2-seam-state`, gameplay).
7. **On three acts, a cell from an earlier act shows the wrong number of days** (ask `G2-cell-act`, gameplay).
8. **A real device's video keeps no seed** (`SEED_UNREAD`) until the observation carries one (ask `G2-seed`, harness).
   The unit history asks for `BeastObs.seed` from `engine.observe`.

## Asks

Filed: `G2-rest-fade` (harness), above. The units filed `G2-act3-unknown`, `G2-cell-act`, `G2-gate-crowd` and
`G2-gate-row`, and the architect filed `G2-seed`, `G2-seam-state`, `G2-ruth-flag`, `G2-book-lines` and
`G2-boss-trophies`. No ask to graphics is open. Unit look answered `A1-nine-crowd`.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The kept line is cut to 8 words on every shop page | Dropping Nan's line, or the kept line, on the first hatch alone | A correction to one screen is a rule for every screen. Nan's line is the bible's, as written. | `client/views.tsx` `KEPT_LINE` |
| A crowded Ruth's page draws faces under 96 wide with their rules behind the hover | A smaller reading picture | Without the reading, the cards would still be 76 wide at 1024, and 96 is where the longest rules fit (`TALL`) | `client/views.tsx` `STUDY_WORDS_LEAST` |
| The book's pages shrink to fit the drawer | A scrolling drawer, or two columns | `screen.clipping` faults a part scrolled out of sight. Two columns of 156 px cramp the names. | `client/history.tsx` `bookFit` |
| A past video's sheets are drawn on the fixture's game where it reached past the pack's acts | Always the pack, or always the fixture | The pack's live plan reads "SHEET 1 OF 1", so a pack video must too. A three-act video needs three. | `client/history.tsx` `videoGame` |
| The 46 name cuts are left to `T7-name-slack` | Widening faces in the client to clear the subpixel | Measured: scroll is client plus 1, and each name runs 1.05 to 1.28 px past. The shell's fit and the walker disagree. | Answer `T7-name-slack`, or widen faces in `client/views.tsx` and `client/fight.tsx` |
| The rest race is asked of the harness | A delay in the client | The fade is the shell's (`ui/presence.ts`), timed by the stage (`stage/app.ts`). The client times nothing of it. | Ask `G2-rest-fade` |

## Done, and open

**Done:**

- Ten checkpoints.
- Both loops green on one build.
- Six defects mended, each with a regression test.
- LN400 confirmed passing.
- LN401 confirmed on `moment:` frames only.
- The name cuts measured.
- Ask `G2-rest-fade` filed.

**Open:**

- `screen.clipping` waits on `T7-name-slack`.
- `screen.glyphs` waits on `T7-onoff-starstruck`.
- `screen.installed-card-seen` waits on `T7-moment-installed`.
- The rest race waits on `G2-rest-fade`.
- Findings 2 to 8 above.
- The lookers' pass by mouse has not been run. Nobody has yet seen the raised face, the risen spine, the fixture's
  fights or the drawers in a browser.
