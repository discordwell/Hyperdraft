# T7 r3 p0: fixer

Stage T7 (the slice) of `beast`, round 3, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `5acbb4e6a`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Logs, probes, the paint job and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r3/p0/fixer/`.

## In one line

The three lookers' findings are mended at their causes where the cause is this lane's: 27 mends, each with a test that
fails without it (seventeen broken in place and run red with `mut.py` in my scratch; the rest assert words or parts the
old code never drew), two small ones, and LN124's words. The
drawing and input loops are green on one build. The gate blocks on two checks, both the harness's: `screen.truth` holds
the moment frames to the step's last numbers (HT mended the frames runner and not the gate's check: ask
T7-moment-truth-gate), and `screen.harder-way` reads run-6a's Hard room against a plain Fight and the Stores together
(ask T7-harder-each).

## The build to play

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The loops ran with `YARD_GFX_PORT=4981`.
The build the loops and the gate read is client `45e3dc861e31`.

## What was done

Finding numbers are the lookers': S (looker-screen), R (looker-rules), F (first-timer).

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | S2, R1, F2 (3): the END TURN tooltip stuck over the rightmost plate through the next turn | The press closed only a tooltip standing inside the disc; the disc's stands by the pen's plate (`discTipAnchor`), and a hover still waiting opened after the click | The press closes the disc's own tooltip by its own leave, open or waiting (`pen.tsx` `hushDisc`) | fight.test "closes the play disc's tooltip as the press starts, though it stands by the pen's plate..." |
| 2 | S1 (3): a held aim card forecast its number on every thing | Only a plate's hover said which thing was pointed at; the figure's did not | A figure pointed at is the thing a held card previews on (`fight.tsx` `FigureTip` `onOver`) | fight.test "makes a thing's figure, pointed at, the thing a held card shows its play on" |
| 3 | F3, S4 (3): END TURN left out a dare's forfeit, and a dare lost by clearing the room | The door's plan read only the hits | Each plan reads the dare's events of the press (won, lost, owed); the forecast says them, the Stunt Mat when it takes the first (`turn.tsx` `dare`, `pen.tsx` `dareSaid`); engine.test holds the plan's dares to the press's | fight.test "says on the play disc what the press does to the dares..."; engine.test plans-kept now compares `dare` |
| 4 | F1 (3): the plan's corridors ran together | Straight runs door to door lay a few pixels apart across a 22 px gap | A floor plan's corridors: a door of its own (out on a room's right half, in on its left), up, across at a height of its own ordered by fewest crossings (at most four deep), up; widths from the closest spacing; the empty row 0 given to the rows; rooms 0.42 of a row high, 0.94 of a column wide (`grid.tsx` `corridorsOf`, `corridorWidths`) | run-pages "draws each corridor from a door of its own to a door of its own, never along another..." (24 seeds, three sizes) |
| 5 | R2 (2): an intent told Hold's outcome with the door set to Shut | `intentOf` read the pen, not the door's plan | A thing the press in force catches shows the cage chip; the facts state the same (`table.tsx` `intentOf`, `facts.tsx`) | fight.test "shows the cage as the intent of a thing the press... will catch" |
| 6 | S3 (2): Indoor Voice's turn-end Fright was on the forecast only | Plate and push tips read Fright now; the press adds `louder` first | The plate and push tips say it (`fight.tsx` `frightLine`, `classLine`) | fight.test "says on a thing's plate and push the Fright Indoor Voice lands..." |
| 7 | F11 (2, screen part): nothing said Fright stays past the nerve | No tip said it | A loose thing past its nerve says Fright never wears off and it runs back in each turn (`frightLine`) | same test |
| 8 | S5 (2): NAMES hid the played count at 1024 | "Cards played this turn" under a 64 px column | The piles' NAMES are one word (`fight.tsx` `PILE_NAMES`) | fight.test NAMES test, extended at 1024 |
| 9 | S7, R8, F17 (2): captions covered his head at 1024; one-word wraps | Captions stood stacked on his side | Across the top in centred rows where their estimated rows clear every intent and his head, else on his side; balanced wraps (`captionSpot`, `captionRows`) | fight.test "stands the lines said over a fight across the top where..." |
| 10 | S8 (2): two trophies read as a rewind control | Indoor Voice and the Bullhorn were one horn | Indoor Voice is a sound meter (`art.tsx` `trophy`) | look.test "draws each trophy's stand-in as a picture of its own" |
| 11 | R6, F12, LN26 (2): the video read as a thin line | A 5 px line | The player's foot: the picture darkened toward the stage's foot, a 10 px bar with an ink edge, caged share in his chalk and held share loaded ahead (`dress.tsx` `Timeline`, `PlayerFoot`) | fight.test "runs the video's timeline..." extended |
| 12 | F6 (2): narrow hand cards at 1024 showed no numbers | The narrow face drops its rules | It shows its printed numbers by glyph beside the Loud chip (`table.tsx` `cardNumbers`, `NarrowCard`) | fight.test "shows on a narrow hand card the numbers its rules print" |
| 13 | F7 (2): "MEGAPH / ONE" on a full hand card at 1440 | The Loud chip left a 49 px name box | Where the longest word would not stand beside the chip at 11 px, the chip stands over the picture (`loudBesideTitle`, `LoudOffCard`) | fight.test "takes the Loud chip off the title bar..." |
| 14 | F9 (2): the Riled sentence read as added on top | The reasons followed a number that already counted them | "it hits you for 21 in all. ... and that adds 14 to each hit" (`hitWhy`, `chipsOf`) | fight.test hit-chip test, with the Patrol case |
| 15 | F10 (2): Squeeze In put up nothing for things running in | The card said "for each thing in the pen" | Squeeze In and Head Count say "in the pen now" (`mechanics/pen/words.ts`) | games/beast/test/words.test "a card that counts the things in the pen says it counts those in it now" |
| 16 | F4 (2): a dare that cannot be won taken with no word | Nothing compared the bet with the room | A dare card whose bet exceeds the things left is marked, and an open dare the room cannot meet is drawn as danger and says so (`DareNoWin`, `dareLine`) | fight.test "marks a dare card whose bet the room can no longer meet..." |
| 17 | F4 (2): the forfeit landed at the next fight unseen | Its hit folds in before the fight's page | On a fight's first turn, the forfeits owed from the last fight stand on a paper chip by his plate (`forfeitLanded`, `ForfeitNote`) | fight.test "says by his plate, on a fight's first turn, the forfeit owed..." |
| 18 | LN124, R3, F5 (2): the game's words | `content/index.ts` set none | money "prize money", relic "trophy", outFirst, hits "reached", statusEnds "ends"; `game.json` names `content/index.ts` in the graphics lanes, as LN119 named `map.ts`. The probes read "prize money" | probes-t7 S25, S26 (updated) |
| 19 | LN127, R4: the Hard room's pay word | relic was unset | With relic "trophy", run-7c passes at every size | the gate |
| 20 | S9 (1): the map drawer marked the room being fought cleared | The room stood on counted as cleared | In a fight, the room he stands in draws no cleared tally (`grid.tsx` `RoomOf`) | run-pages "marks the room being fought as where he is, not as cleared..." |
| 21 | S10, F16 (1): sold looked like unaffordable; no shop heading | Both faded alike; no heading | "The Shop" heading; a sold card or trophy leaves a dashed space marked Sold (`SoldSpace`) | run-pages "heads the shop, and leaves a card bought as an empty space marked sold..." |
| 22 | S11, R8 (1): GUARD POST printed under row 1; SHEET 1 OF 3; three Route parts | Fixed in the drawing and the dress | No printed row-0 room; "SHEET n OF <acts>"; a Route part an act, whole on the won ending (`sheetSvg`, `route`) | dress.test "draws the Route a part an act..." |
| 23 | R8 (1): the hits chip read "✱ 8 /14" | x/y form | "✱14 ✚−8": all of it, then what reaches his health (`HitsAfter`) | fight.test "draws the hits coming as all of it..." |
| 24 | R8 (1): "END TURN: HOLD THE DOOR" with nothing in the pen | The door's name always | Plain "End turn" when nothing is in or running in (`turn.tsx` `pressName`) | fight.test "names the press plain End turn..." |
| 25 | R8 (1): "it gives itself 2 Counted" said nothing of Counted | No note | A status given is said with its note (`chipsOf`) | fight.test hit-chip test, extended |
| 26 | F18 (1): Hype's tip never said how it is gained | Its line | "a card that says "gain Hype" adds to it" (`index.tsx`) | words.test "tells the rules' own numbers", extended |
| 27 | Mine, from 4: the title block stood over row 2's corner room at 1024 | Row 1's band is shorter on 12 rows | The block is no taller than row 1's band (`titleBlockOf`) | run-pages "lays every room of the plan..." extended |

Small, without tests (tiny): the ending's cage count is titled "What you locked up" (F14, was "Your block"); the grid's
switch on a stop's kind covers the core's new `either` kind (tsc failed on the merged core); `test/dare.test.ts` line
238's type fault (the base's).

R7 (LN28, 1): one repaint of the Counting Man's attack (arms raised over its head, a blank face, a long gaping mouth). It
read as a scream of fear, the rejected "afraid" try again, so it is set aside as
`rejected/gloss/char.boss_1.attack.scream.png` and round 2's picture is kept (`art/tables.ts` comment dated; job record
`jobs/t7-r3p0-fix.json`).

The style packet says the same: sections 2 (the player's foot), 4 (the plan's rows, title block and corridors) and 16
(the hits).

## The loops and the gate, on one build

Client build `45e3dc861e31`. Logs: `logs/client-L3.log`, `gfx-3.log`, `gfx-input-3.log`, `screens-3.log`, `gate-1.log`,
`gate-2.log`, `coldread-1.log` to `coldread-3.log`; the verdicts are `gate-runs/beast/verdicts/T7.json`. Loop runs 1
and 2 (`loops-1.log`, `loops-2.log`) failed on a type of mine and a test of the cold open's press name, both mended.

- **Client suite:** 10 files, 252 pass (246 at the start). `tsc` clean on the client, its tests, the game and its art.
  The game's own fast tests: 22 files, 368 pass and 2 expected fails. The art tests: 11 pass.
- **`pnpm gfx --game beast`:** 107 frames, 0 failing (the moment class passes on the merged shell). Facts at five sizes
  ok, 26 of 26 plants shown.
- **`pnpm gfx:input --game beast`:** green, 41 pass (flash at LIGHT and the recorded run included).
- **`pnpm yard check --stage T7 --game beast --record`:**
  - Pass: every gate but two, and every advisory but the cold-read list.
  - Fail, ask: screen.truth, 60 faults, all moment frames (burst, and the nine staging frames
    `encounter-<case>-scare-<level>`): the intent drawn at the moment (6, 5, 5) against the next turn's (10, 7, 7).
    HT's 4c46d1b5b gave the frames runner the moment rule and not the gate's `truth.ts` (LN127; ask
    T7-moment-truth-gate).
  - Fail, ask: screen.harder-way on run-6a alone (five sizes): its row offers a Hard room (a trophy and a card), a
    Fight (a card) and the Stores (a trophy, no fight), and the check takes the most of each part over the plain ways
    together, so nothing is beyond whatever the page draws. run-7c passes (ask T7-harder-each).
  - Fail, band: art.screens, 38 faults (34 at round 2's re-gate). The fight screens are a little less busy than round
    2's; the run screens are new to the list, over by 0.0 to 0.6 points at each size, from the floor plan's corridors.
- **The cold read** (`node harness/readers/stage.ts --game beast --question words`, three runs, three trusted readers):
  350 lines, 301 read by two or more; 867 answers on file. The list holds 179 entries (180 in round 2): 49 not passed,
  130 the readers would cut. Of this round's own lines, the hit tips' new form ("it hits you for 4 in all. It's Shaken,
  and that takes a quarter off.") and the status note on an intent are on it; the rest are older lines (the pen's
  tooltips, the trophies' offered buttons with no break, ask T7-offer-words; the class words; the bible's lines).
- **The gate, again after the cold read** (`gate-2.log`): the same verdicts.

## Asks filed

- **T7-moment-truth-gate** (harness): the gate's screen.truth still holds moment frames to the step's last numbers.
- **T7-harder-each** (harness): screen.harder-way reads the pay beyond against all plain ways together.
- **T7-dress-tips** (harness): the bar's dress counts take no tooltip (R8).
- **T7-lost-cells** (harness): core closes a fight's run state on a win only, so the lost ending leaves out the lost
  fight's cages (F14).
- **T7-last-blow-hold** (harness): the shell turns to the reward with the last blow barely seen (S12, F18).
- **T7-rarity-pin** (harness): the rarity pin stands over a long name on a narrow face (R8).
- **T7-health-forms** (harness): "loses 5 nerve left" (R8).
- **T7-close-true** (gameplay, A1): the bible's fixed close says what the fight may not have done (R5).
- **T7-ruth-cold** (gameplay, A1): Ruth's scene names no one the player has met (F15).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | LN124's "the run page passes its plan's inks to the shell's RunMap": the plan stays the client's own drawing (`SitePlan`) | Draw the run page with RunMap and the plan's inks | RunMap lays stops as round marks spaced evenly by row (`mapLayout`), so it cannot stand rooms on the sheet's printed rows and columns, its corridors, pay marks, key card or the face pin; LN23 asks for an in-universe plan, and the lookers read this one as one. Its page contract (data-stop, data-path, data-stop-mark) is RunMap's, and map-shows-ahead passes | `SitePlan` in `views.tsx` `Plan`: draw `RunMap` with `inks` instead |
| 2 | `game.json` names `content/index.ts` in the graphics lanes, for LN124's words | Leave the words to the gameplay lane | LN124 puts the words in this round; the guard reads a lane path a stage names in its own game | Drop the line from `game.json` and move the words with the gameplay lane |
| 3 | Corridors cross square where a graph makes them, at most four heights a gap | No crossing (up to seven heights in a dense fan, 3 px apart) | Seed 6's fan of seven needs seven heights for no crossing; four keep them 5.4 px apart at 1024 | `LANES` in `grid.tsx` |
| 4 | Rooms 0.42 of a row high and 0.94 of a column wide; 12 rows | 0.62 by 0.74, 13 rows | The corridors need the gap; a row's rooms stand two columns apart | `sheetOf`, `PLAN_ROWS` |
| 5 | LN26 answered with a player's foot (shade, bar, loaded share) | Corner brackets and a recording dot | Packet section 2 refuses a viewfinder ("no corners, no dot": look-4, comedy-7) | `Timeline`, `PlayerFoot` in `dress.tsx` |
| 6 | Captions across the top in rows when their estimate clears every intent and his head | Always on his side | Stacked on his side, they covered his head at 1024; screen.dress passes the rows | `captionSpot` in `fight.tsx` |
| 7 | The Loud chip leaves a full hand card's title where the longest word, by estimate, would not stand beside it | Only Megaphone | The estimate is conservative: Surprise! and Hello, Everybody! move it too | `loudBesideTitle` in `table.tsx` |
| 8 | Squeeze In and Head Count say "in the pen now" | The card's rules unchanged | The first-timer read that two things marked to run in would count | `penCardOpText` in `mechanics/pen/words.ts` |
| 9 | The Counting Man's round-2 attack kept | The sixth try | It read as afraid, the rejected try again | Move `rejected/gloss/char.boss_1.attack.scream.png` to `raw/gloss/char.boss_1.attack.png` and run `pnpm art:finals --game beast gloss` |
| 10 | A sold card leaves a space marked Sold (one word at rest) | Drop it from the shelf | The shelf keeps its places; nothing slides | `SoldSpace` in `views.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: 46 rows, LN6 to LN44, LN115, LN116, LN119 and
LN124 to LN127. LN127 was in the file at my first read. No row was added while I worked. The result lists each row.

## Done

- 27 mends with their regression tests, two small ones, LN124's words, LN127 read on the round's own record.
- Nine asks filed.
- The client suite, both loops on one build, the composed screens, the cold read and the gate.

## Open

Worst first.

- screen.truth on the moment frames (ask T7-moment-truth-gate).
- screen.harder-way on run-6a (ask T7-harder-each).
- art.screens, a band: the fight screens' figure band, the run screens' new 0.0 to 0.6 points, the intro scenes' hues.
  Dropping the corridors' pale tint line at thin widths would take edges off the run screens.
- The lost ending leaves out the lost fight's cages (ask T7-lost-cells).
- The last blow of a fight barely seen before the reward (ask T7-last-blow-hold).
- A fight's way out says what may not have happened (ask T7-close-true); Ruth's scene names no one (ask T7-ruth-cold).
- The bar's dress counts have no tooltip (ask T7-dress-tips); "loses 5 nerve left" (ask T7-health-forms); the rarity
  pin over a long name (ask T7-rarity-pin).
- A hand of nine at 1440 shows spines with no names (ask T7-fan-names); a name breaks anywhere at the shell's last step
  (ask T7-name-break).
- The map drawer's narrow column draws doors about 2.4 px apart where a room has four: cramped, never on each other.
- The burst spiral and an easy Act 1 (S6, F11's rules part, F13): tuning, placed with the rules seat (LN37, LN43, LN44).

## Left

- The cold read's list (advisory, 179 entries) is not worked through: this round's new hit-tip wording is on it, and
  the money word changed 295 lines the readers read again.
- The open ask T1-credits (the SCP credits in the client) is assigned to G1.
- No lookers' play of this build: the next look round's.
