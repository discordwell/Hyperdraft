# T7 r9 p1: fixer

Stage T7 (the slice) of `delve` (*The King Below*), round 9, part 1, after the three lookers. Lane: graphics, at
`yard-trunk-lanes/words`, branch `yard/delve/T7`, head `3bf9d80f3`. My changes sit on top of p0's, uncommitted, for the
stage's end. Paths are from the lane's `yard/` folder. `fx/` is my scratch folder,
`yard-trunk-lanes/delve/scratch/T7/r9/p1/fixer/`.

**In one line.** Eleven of the lookers' findings are fixed in this lane: ten with a test that fails without its fix,
and one change of words. Thirteen asks carry the rest: six to gameplay (assigned to A1) and seven to the harness. The
gate fails only `screen.harder-way`, on content. A new frame now lets it read the one-way run page on Hard as well.

## The build to play

From the lane's `yard/` folder (the last `pnpm gfx:input` built `packages/shell/dist/delve` from this tree, the tree
the gate built as client 65e570fd6e75):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4891
```

Port 4840, the default, may be taken on this machine; any free port works. I left no server or browser running.

## What I fixed

| Finding | The fix | Test (fails without it) |
|---|---|---|
| looker-screen 2: the Guard shield is the plate's own colour, so "10 123/123" reads as one number | A plate's chips take Guard's blue (`INK.guard`) with its number in the text ink (`client/fight.tsx` `PLATE_INKS`). In delve the shield is the only chip on a plate: no foe puts a status on Wren, and a foe's statuses are on its own line, which keeps the plate's ink | `test/look.test.tsx` "draws Guard's shield apart from its plate, its number readable on it" (5.4 to 1 on the plate, 5.3 to 1 for its number) |
| looker-first-timer F4: Drive Home's face reads "5×" and a Cairn, as 5 a Cairn | Each road's face shows its first three steps as the module counts them (`standing.ts` `driveTimes`, `foldSteps`, `temperTiers`): Drive Home "5/10/20" and a Cairn, Raise the Fold "+5/15/30" and a wall, Temper "+2/6/12" and an edge (`client/table.tsx` `opLine`). A laid Drive Home still says what it hits for | `test/fight.test.tsx` "draws each road's count as the steps the module counts, never a size times a count" |
| looker-screen 4: with Names on, the Mattock's face runs "Width Width Tier 1" off the card | The width and the tier are two groups, so a line breaks between them (`faceLine`). A probe with the looker's own tool, at six sizes on 15 frames, finds no word cut on a hand card (`fx/names/`) | `test/fight.test.tsx` "lets a line break between the width and the tier" |
| looker-rules 6, looker-first-timer F2: the ways on jump across columns | A row's ways stand round the column Wren dug, held inside the layer (`client/grid.tsx` `hereOf`, `waysStart`). The dug cell a step records is the one the page drew (`DugOf` takes the rows dug) | `test/run-page.test.tsx` "puts a row's ways round the column Wren dug, so the way taken touches the cell above" |
| looker-screen 9: Act Two's run page draws the meadow's house | Below the meadow, the section's sky, turf and house are covered by the act's own rock: the blue stone for Act Two and the teal for Act Three (`grid.tsx` `coverOf`). This is a stand-in until the art run builds a section for each act | `test/run-page.test.tsx` "draws no meadow house over a layer below the meadow" |
| looker-first-timer F9: with Names on, the plain ways have no word | A plain way's kind ("Fight", "Dig on") is written under it, where "Harder" stands under the harder way | `test/run-page.test.tsx` "writes each plain way's kind under it with Names on, and none with Names off" |
| looker-first-timer F6: nothing says the act ended, or that 21 health came back | The boss's reward says "Act one is over, and you get back 21 more health. Act two starts as soon as you take a card or skip." The heal is the engine's own step, read where the client already reads the next fight (`client/engine.tsx` `nextFight`, `Next.heal`; `views.tsx` `nextWords`) | `test/rendered.test.tsx` "says on the boss's reward that the act is over, and the health its end gives back" |
| looker-rules 10 (L60): the forge says "You have 2" beside the bar's own 2 | The line says only what a raise takes here (`views.tsx` `forgeShort`) | `test/rendered.test.tsx` "says the fight is won, and says why the forge offers nothing" |
| looker-first-timer F7: nothing ties the digging to the king | The run page's line under the place's name is "Choose your way down to the king." (`views.tsx` `RUN_LINE`) | none: a wording change |
| looker-screen 8: frame `fell-discard` opens an empty drawer no player can open | The frame is its own moment, on a deck of twice the starter, so the pile holds the first Work's cards. On the starter's ten cards, the next hand's draw shuffles the pile back in at every Work | `test/facts.test.tsx` "open the discard pile's drawer only on a pile that holds a card" |
| looker-rules 2, looker-screen 1: no frame holds a run page with one way | A new frame, `run-last-hard`: the act's last run page on Hard, reached from the Hard opening, drawn with Wren's ore spent as the rules looker met it (`facts.tsx`). It offers one way (Bear in the Hill) and nothing else, so `screen.harder-way` now fails it. The defect is content's (ask T7-hard-one-way) | `test/facts.test.tsx` "record the act's last run page on Hard, the page before its boss" |

`fx/mutate.py` undoes each fix in turn, runs its test, and puts the file back. All 11 breaks failed their tests, each at
its own assertion (`fx/mutate.log`). The 11th break keeps a raise on offer on `run-last-hard`.

Two older tests changed with the fixes, each with a dated comment. The plate-ink test now holds the marks line to the
plate's ink and the plate to Guard's. The forge-words test no longer expects "You have".

## Asks filed

To gameplay, each assigned to A1:

- **T7-hard-one-way.** On Hard, a run page offers one way (27 of 57 Hard pages in the screen looker's runs). The slice's
  new frame makes the gate read it.
- **T7-act-seam.** The act seam's scenes and closing pictures in content.
- **T7-boss-opening.** A boss fight opens with no line of its own (`opening: null`).
- **T7-map-ahead.** No map ahead (LN22's golden rule). Its check examines 0 pages.
- **T7-refusal-fit.** A refused lay advises the very lay it refuses.
- **T7-card-words-long.** Raise the Fold's words are 140 words, Temper's 112 and Light the Room's 75.

To the harness:

- **T7-tip-press.** Work's tooltip stays open through the whole replay.
- **T7-rest-bare.** Walked foes stand bare for about 0.2 s after rest.
- **T7-tip-shell-more.** The intro's controls, a drawer's close and the settings choices have no tooltip.
- **T7-card-words-budget.** No target for a card's words.
- **T7-plate-tip.** The shell's Plate fixes its tooltip line, so the plate cannot list a foe's moves.
- **T7-names-width.** The card fit reads height only. Two cuts are left that are the Card's own: the picture window's
  glyph, 6 to 7 px at 1024 and 1280, and a laid card's last names, 2 px at 1920 and 2560.
- **T7-input-port.** The input loop's contract spec failed because another session's play server held its fixed port.

## The loops and the gate, on one build

- `tsc -p games/delve/client` and `tsc -p games/delve/client/test`: 0 errors.
- `pnpm gfx --game delve` on the final tree: green in 223.8 s, with 60 frames at 5 sizes and 26 of 26 plants shown.
  The client's tests and their typecheck passed inside it (`fx/gfx2.log`; the first run, before the last frame change,
  was green in 326.8 s, `fx/gfx.log`).
- `YARD_GFX_PORT=4950 pnpm gfx:input --game delve` on the final tree: 36 passed and 1 failed (`fx/gfx-input2.log`).
  The red one is `play.spec`'s "a figure flashes when hit" at LIGHT, as at p0 (ask T7-flash-turn).
  - The port is moved because a play server from another session holds 127.0.0.1:4838, the contract spec's port. The
    first run on the default port failed `contract.spec` with `EADDRINUSE` (`fx/gfx-input.log`; ask T7-input-port).
- The gate, `pnpm yard check --stage T7 --game delve --record --runs fx/runs` (`fx/gate.log`,
  `fx/runs/delve/verdicts/T7.json`):
  - **Pass:** every gate but one. `page.every-card-renders` (9,760), `page.says-true` (108,970), and `screen.clipping`,
    `dress`, `glyphs`, `hand-veiled`, `pending-choice`, `text-contrast`, `text-size`, `truth` and
    `words-at-rest-fight` on 300 pages (60 frames at 5 sizes). `screen.figure-size` (215), `intro-pictured` (15) and
    `resize-sweep` (6) pass too. `art.screens` (band) passes on 40, and the gate composed the screens and scenes in
    `art-runs/yard-delve/final/voxel/` again for this build.
  - **Fail:** `screen.harder-way`, with 10 faults. Five are `run-elite` at each size: the Ice Cave pays nothing more
    (ask T7-elite-pay). Five are the new `run-last-hard` at each size: "the page offers one way on (Bear in the Hill)
    and nothing else" (ask T7-hard-one-way).
  - **Advisories that fail:** `page.look-alike` (46; T7-width-opening) and `words.cold-read-list` (examined 0).
  - **The first gate on this round's work** (`fx/gate-1.log`) did not fail the new frame. The page also offered five
    forge raises, and the check reads a page as one choice only when nothing else is legal. The frame is now drawn
    with the ore spent, as the rules looker met the page (2 ore where a raise takes 3). Its test holds that no raise
    is on offer. The second gate is the one above.
- The cold read, run last: `node harness/readers/stage.ts --game delve --question words` (`fx/coldread.log`). It found 216 lines on
  the route and failed: "1 readers seated on the cold read, 2 must decide". claude-opus, codex and claude-sonnet were
  each replaced for passing the 72-word speech plant. It read no line (ask T7-cold-read-seat-2). So this round's new
  lines have not been read cold: the run line, the act's end, the forge's line and the ways' names.

## What I kept, and why

My base is p0's build: the integrator's slice and the p0 fixer's tooltip and test work. Nothing in this round's findings
touched the engine's rules, the motion, the composed screens' layout or the cast. I kept these:

- **The plates' flat ink for everything but the Guard shield.** r7 took framed chips off the plates for the figures'
  band. The foes' marks lines keep the plate's ink. Only the one shield takes a colour.
- **Hand cards by keyboard.** The screen looker found that no card could be laid by keyboard. The code at this head
  makes each hand card focusable, picks it up on Enter or Space, and moves focus to the first block that takes it
  (`fight.tsx` `HandCard`). I checked this in the browser at 1024 and 1440 (`fx/tools/keys.ts`, `fx/keys.log`). The 24th Tab
  reaches a hand card. Enter picks the card up and moves focus to block 1. A second Enter lays it. So finding 6 does
  not hold at this build. 24 presses to reach the hand is long: that is left, not fixed.
- **The integrator's decisions** on the run page's dug rows, the keyline, the Stair's frame and `MARKS_LEAST`.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The Guard shield is Guard's blue on every plate | Leave the plate flat and frame the shield in a light line | One shield is a few edges in the figures' band. r7's fault was a row of white framed chips. The blue is the "three stones are Guard" glyph's own ink | Set `PLATE_INKS` back to `ON_PLATE` and frame the shield instead |
| A road's face shows its first three steps, "5/10/20" | Show the hit at the count standing now, in hand | A face is read on the reward and in the deck, with no course. Three steps show the curve everywhere | Change `opLine`'s `steps` |
| A row's ways round Wren's column. At the layer's edge with three ways, one stands two columns off | Widen the layer | The layer has five columns, so a column at the edge has one neighbour inside it | Change `waysStart` |
| Act Two and Act Three cover the meadow with flat rock | Draw the meadow's section on every act, as before | The owner's B5.27: the page is a map of its own place. The flat band is a stand-in until the art run builds a section for each act | Remove `coverOf` |
| `run-last-hard` makes the gate fail on a content defect | Leave the page unrecorded until gameplay mends it | The gate already fails on `screen.harder-way`. Without the frame, the rule fails in play and no check sees it | Drop the moment from `facts.tsx` |
| The Hard walk to that page is fought at 999 health, and the page is drawn with Wren's own | Fight it at Wren's own health | The frame script's `fill` is no Hard player. It lost before day 5. Health changes no lead | Give the script a stronger player |
| The heal between acts is read from the engine's own step, as the reward's next fight is | Copy the heal rule into the client | The architect's rule: the client copies no rule of the module's | None |
| The run page's line is "Choose your way down to the king." | Add a line by Wren to the intro | `words.test.tsx` pins the intro to two lines a screen and to the King as the only speaker | Change `RUN_LINE` |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held LN1 to LN114 each
time, and no row came while I worked. Each row is in the result.

## Open, worst first

1. **The harder way pays nothing more, and `screen.harder-way` fails the gate on it** (worst 4). Ask T7-elite-pay
   (A4). T7-pay-title waits behind it.
2. **On Hard, a run page offers one way** (worst 3). `screen.harder-way` now fails `run-last-hard` at every size. Ask
   T7-hard-one-way (A1).
3. **The run page shows only the next row, so no route can be planned** (worst 3). LN22's golden rule. Its check
   examines 0 pages. Ask T7-map-ahead (A1).
4. **The act seam has no scene or picture** (worst 2). The boss's reward now says the act is over and gives the heal.
   Ask T7-act-seam (A1).
5. **A boss fight opens with no line of its own** (worst 2). Ask T7-boss-opening (A1).
6. **Work's tooltip lies over the plates through a whole replay** (worst 2). Ask T7-tip-press.
7. **The input loop's flash check fails on a first Work where no blow lands** (worst 2). Ask T7-flash-turn.
8. **The cold read reads no line** (worst 2). One reader is seated. Ask T7-cold-read-seat-2.
9. **With a Temper beside the course and a second set this Work, both read as counted** (worst 2). Ask
   T7-temper-counts. p0's waiting test holds it.
10. **The long cards' words are paragraphs: 140, 112 and 75 words** (worst 2). Asks T7-card-words-long (A1) and
    T7-card-words-budget.
11. **With Names on, the Card cuts its picture window's glyph at 1024 and 1280, and a laid card's last names by 2 px
    at 1920 and 2560** (worst 1). Ask T7-names-width.
12. **Walked foes stand bare for about 0.2 s after the page reports rest** (worst 1). Ask T7-rest-bare.
13. **A refused lay advises the lay it refuses** (worst 1). Ask T7-refusal-fit (A1).
14. **A foe's plate tooltip does not list its moves** (worst 1). Ask T7-plate-tip.
15. **The shell's title, new-run, intro, drawer-close and settings controls have no tooltip** (worst 1). Asks
    T7-tip-every-control and T7-tip-shell-more.
16. **The input loop fails a spec when another program holds its fixed port** (worst 1). Ask T7-input-port.
17. **`page.look-alike`** (advisory, worst 1): every card's words open "Width N." Ask T7-width-opening.
18. **At the layer's edge, with three ways, one way stands two columns from Wren** (worst 1, mine). The layer is five
    columns wide, so an edge column has one neighbour inside it.
19. **A row a reload lost is drawn as the tunnel down the middle** (worst 1, mine). Kept, as the integrator decided.

## Left

- **Stand-ins (G1's or the art run's):**
  - The run page below the meadow is a flat cover of the act's rock, until a section is built for each act.
  - The Digger, the Risen Stone, the bear, the eels and Act Three's foes are flat beside the voxel cast.
  - The act-seam pictures and the endings' pictures are missing.
- **Not played by me:** a whole run by mouse. The lookers played two runs each this round. I checked my changes by
  tests, by the names probe at six sizes on 15 frames (`fx/names/`), by the keyboard probe, and by the gate.
- **The first morning's choice of a road's seed** is A1's run layer (ask T5-first-morning).
- **Reaching the hand by keyboard takes 24 Tabs.**
- **The gate and both loops ran on client build 65e570fd6e75**, and no source changed after them.

## What was done, and what is open

Done: eleven findings fixed, ten with a test that fails without its fix; thirteen asks filed; the graphics loop green;
the input loop as at p0 (one red check, on its ask); the gate and the cold read run on this build. Open: the items above.
