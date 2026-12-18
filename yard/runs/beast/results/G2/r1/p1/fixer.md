# G2 r1 p1: fixer

Stage G2 (screens on fixtures) of `beast`, round 1, part 1. Lane: graphics, from `a66127700` with the p0 fixer's
uncommitted work on it. Paths are from the lane's root. Notes: `run/notes/G2-r1p1-fixer.md`. Scratch: the seat's own
(`stage scratch G2 --round r1 --part p1 --seat fixer`). Nothing is committed; the stage's end does that.

**In one line.** Every finding of the three lookers that the client owns is mended at its cause, each with a regression
test; the rest are filed as asks. `pnpm gfx` is green, and the gate gives p0's verdicts again: 20 of 23 pass, and the
same three fail on the same harness faults (46, 5 and 85), with no fault on the five new frames.

## Mended

All under `yard/games/beast/client/`. Each test fails without its fix.

| Finding | Cause | Fix | Test |
|---|---|---|---|
| Ruth makes three cards better and every page said one (looker-rules 1, first-timer 3; worst 3) | `views.tsx` `offerWords` said "Pick one card"; `Study` was headed "Make one card better" always; SKIP's tip was the engine's "leave without making a card better" | `studyLabel`, `heldTip` and `studyHeading` say the pack's count, then what is left ("Make two more better"); after a card, the finish says "SKIP THE REST: Go on without making the last two better" (`finishWords`) | `test/run-pages.test.tsx` "Ruth's page, which makes more than one card better" |
| A seventh trophy pushed Settings off the bar at 1024 (looker-screen 1; worst 3) | The trophies were one row that never wrapped, drawn twice (`views.tsx` `Trophies`, `fight.tsx` `Held`) | One shelf for both bars (`fight.tsx` `Held`), fitted to the room the laid-out bar leaves, before paint and on resize; the rest fold into one "+N" chip that names each behind its hover (`trophiesShown`, `MoreTrophies`). New frames `shelf-run`, `shelf-reward`, `shelf-fight` hold every trophy, so the gate's clipping check reads the bar full | run-pages "the trophies in the bar" |
| A door shut on two drew two cells; the engine makes one (first-timer 1; worst 2) | The layout stood each shut thing at its own home, with a cell drawn round each | `engine.tsx` reads each cell's heads (`BeastObs.cellHeads`); `table.tsx` `cellGroups` cuts the caught into cells and the layout stands a cell's things together; `fight.tsx` `CellOver` draws one cell round them | `test/fight.test.tsx` "stands what one door shut in one cell ..." |
| Hype hidden after The Biscuit Tin and Wait For It (first-timer 2; worst 2) | The page drew Hype only from the cage's view, which hides it in a deck with no card that reads it | `cage.tsx` `hypeDrawn` draws the cage's own Hype once raised, its hover saying what would turn it into something (`HYPE_UNREAD`); the facts state it; the keyword now says "unless a trophy gives you some" | fight "Hype in a deck that reads none" |
| The draw and discard piles never opened (looker-rules 2; worst 2) | `fight.tsx` `Pile` was a picture with a hover | A pile that holds a card is a button that opens a drawer of its cards, sorted by name with their copies (`table.tsx` `pileCards`, `views.tsx` `PileDrawer`); frames `fight-draw`, `fight-discard` | fight "the draw and discard piles" |
| Faces drawn with an empty words box (looker-screen 2; worst 2) | `views.tsx` `SmallFace` and a narrow `StudyCard` drew the face with its text removed | What the card does stands where its words would, as glyph-and-number chips, as a narrow hand card shows it (`fight.tsx` `FaceNumbers`, `views.tsx` `Bare`); the deck drawer's toggle now changes them too | `test/rooms.test.tsx` "a face drawn without its rules" |
| Nan's three things and her hatch drew no one (looker-rules 4, looker-screen 3; worst 2) | No picture on either page | `ART.nan` (`art.tsx` `nanAtBars`): her painted figure in her armchair on his block's plate, Cell One's bars either side, over her three things and beside the hatch's heading | run-pages "Nan on her pages" |
| Walking past a Hard room was said only after (first-timer 5; worst 2) | Nothing on the choice read what it shut | `behind.ts` `walksPast`: an open room's hover says how many Hard rooms going there walks past, and that what is in them gets out | run-pages "a way on that walks past a Hard room" |
| The boss's page lettered about 5 px; the stop said "Boss" (looker-screen 5) | `grid.tsx` `PAGE_TITLE.least` 6 | Lettered at 9 at least; the last stop's hover names the boss | `test/ahead.test.tsx` "letters the boss's page at a size a player reads ..." |
| The dare's chip stood on his feet (looker-screen 6) | The dares sat over his plate, whose status row stood empty | A lone dare stands on that row while he has no status (`fight.tsx` `daresAt`) | fight "his dare" |
| A caption at rest ended on a comma (looker-screen 7) | `dress.tsx` `clauseBeats` cut a sentence at its comma | A run that goes on ends on "…" and the next begins on one (`CARRIED`) | `test/dress.test.tsx` "say a sentence too long ..." |
| One card alone under a full row at Nan's hatch (looker-screen 8) | Rows were filled greedily | Rows as even as the count lets them be (`views.tsx` `evenRow`, `fitCards`) | run-pages "lays a row of cards as evenly as its count lets it ..." |
| "You slept" drew no health (looker-rules 5) | The panel covers the bar | The panel draws his health after the sleep | run-pages "stands what a Rest healed ..." |
| The Rest room he stood in said "Done." while its choice was open (looker-rules 6) | `grid.tsx` `roomLine` read only `been` | It says he is there and picks first (`CHOOSING_LINE`) | run-pages "says the room he stands in waits on his choice ..." |
| A deck card at the hatch did not say what a press does (looker-rules 8) | Its hover was the card's text alone | It adds "Click it to pick it for Take out, or drag it there." (`pickOutLine`) | run-pages "a card of his deck at Nan's hatch" |
| Numbers stood before the figures walked in (first-timer 7) | The cage's plate, the counts, the dares and END TURN's forecast had no figure to wait for | Each waits for him to stand in his place (`useArrived(HERO)`) | `test/cage.test.tsx` "the counts with no figure of their own" |
| The push chip's mark was never named (first-timer 8) | Its hover said only the push | It names the class its mark shows (`pushOfLine`, `CLASS_NAME`) | cage "a thing's push chip" |
| A won fight cut to the reward as the door shut (first-timer 11) | At motion off the last cell's hold had no number, so it held nothing | It holds by its heads at every motion level (`beats.tsx` `cellBeats`) | `test/beats.test.tsx` "locks A Hundred Days' one ..." |

## The carried rows

- **LN399** (`screen.glyphs`): Starstruck is on or off, so its chip has no count; it stands on ask `T7-onoff-starstruck`
  (harness). 5 faults, as before.
- **LN400** (`screen.hand-veiled`): passes, as at p0.
- **LN401** (`screen.installed-card-seen`): the 85 faults are all on `moment:` frames; ask `T7-moment-installed` (harness).
- **LN402** (`screen.words-at-rest-fight`): passes. Two five-word names are still dealt; ask `T7-name-five` (gameplay).

## The loops, on one build

- Typecheck clean. The client suite passes 434 of 434 (418 at the start of the part).
- `pnpm gfx --game beast`: green in 328 s. 165 frames, 181 pictures, none failing; facts read 165 frames at five sizes,
  26 of 26 plants. Shots read by eye at 1024 by 768: `shelf-run`, `shelf-fight`, `opening`, `shop`, `study-held`,
  `boss-2`, `dare`, `fight-discard`, `rested`, `deck-run`.
- `pnpm gfx:input --game beast`: the resize sweep is ok (7 screens, 3 of 3 plants). 46 specs pass. `rest.spec`
  fails "e1 at 0.96", in the run and alone, as it did at the base: ask `G2-rest-fade` (harness).
- The gate, `pnpm yard check --stage G2 --game beast`:

| Check | Verdict | Faults | Waits on |
|---|---|---|---|
| `screen.clipping` | fail | 46, every one `screen.name-cut`, 1 to 1.7 px | `T7-name-slack` (harness) |
| `screen.glyphs` | fail | 5 `screen.glyph`, Starstruck on `marks` | `T7-onoff-starstruck` (harness) |
| `screen.installed-card-seen` | fail | 85 `screen.installed-card-unseen`, all on `moment:` frames | `T7-moment-installed` (harness) |
| the other 18 gate checks and both advisories | pass | | |

## Asks filed

- `G2-finish-word` (gameplay): the engine's name for finishing Ruth's page is false once a card is made better.
- `G2-stores-one` (gameplay): the Stores offers two trophies; the screen list says one.
- `G2-curse-nan` (gameplay): Hard's curse names Nan on the first fight, before she is met.
- `G2-map-fan` (gameplay): a stop leads to every stop of the next row, so the plan's corridors run side by side.
- `G2-tip-stuck` (harness): a tooltip stays over the hand after the hand is laid out again under a still pointer.
- `G2-card-squash` (harness): A Hundred Days' picture squashed and its keyword underlines crossing at 1280 by 720.
- `G2-plate-row` (harness): the plate reserves an empty status row.

The 115 open asks to graphics are the A3 pool's (new cards, trophies and counts). The A3 pool is not in this lane
(`yard/games/beast/mechanics/cage/pool` is absent here), and none is one this stage must close.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| Hype raised in a deck with no card that reads it is drawn, saying what would cash it in | Keeping it hidden, as the cage's view does | The first-timer read The Biscuit Tin and Wait For It as broken | `cage.tsx` `hypeDrawn`: drop its second branch |
| The rested panel stays a page with one control, and draws his health | A note on the next page only | It is the template's answer to `T7-rest-seen`; LN379 calls a notice no choice; the first-timer read it well | `views.tsx` `RestedOver` |
| A lone dare stands on his plate's empty status row | Over his feet, as before | The looker's crop: the chip covered his feet over a half-empty plate | `fight.tsx` `daresAt` |
| The push chip's hover names the class (Safe, Euclid, Keter) | No class word on the fight page | The first-timer could not name the marks; "Keter" first appeared in the act's close (`T7-cold-words`) | `cage.tsx` `CLASS_NAME` |
| Extra trophies fold into one "+N" chip | Smaller trophies, or a second row | A second row does not fit the 36 px bar; smaller pictures still overflow at 15 | `fight.tsx` `trophiesShown` |
| The plan's knot is left to the map's rules (`G2-map-fan`) | Slanted corridors | Slanted runs across a 27 px gap cross at shallow angles and read as joins; straight runs read as one band in T7 r3 | Answer or decline the ask |

## Done, and open

**Done:** eighteen findings mended at their causes, each with a regression test; the four carried rows read; seven asks
filed; `pnpm gfx` green with its shots read; the gate run.

**Open**, worst first:

- The plan's corridors still run side by side between rows 7 and 9 where one stop leads to every stop of the next row
  (looker-screen 4). Waits on `G2-map-fan`.
- Nan is offered before her scene says who she is (looker-rules 3). The order is core's; waits on `T4-nan-order`.
- The days on a door have no job (looker-rules 7, first-timer 6; LN171). Waits on `T7-days-job`.
- A tooltip sticks over the hand at 1024 by 768 (first-timer 4). Waits on `G2-tip-stuck`.
- A Hundred Days' face at 1280 by 720 (first-timer 10). Waits on `G2-card-squash`.
- His plate's status row stands empty while he has no status and no lone dare. Waits on `G2-plate-row`.
- The Stores' two trophies against the screen list's one (looker-rules 9). Waits on `G2-stores-one`.
- Hard's curse names Nan before she is met (first-timer 9). Waits on `G2-curse-nan`.
- The engine's own name for finishing Ruth's page (first-timer 3's last part). Waits on `G2-finish-word`.
- `rest.spec` "e1 at 0.96". Waits on `G2-rest-fade`.
- The three failing gate checks above, each on its harness ask.
