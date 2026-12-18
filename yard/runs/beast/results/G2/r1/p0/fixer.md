# G2 r1 p0: fixer

Stage G2 (screens on fixtures) of `beast`, round 1. Lane: graphics, from `a66127700`. Paths are from the lane's root.
Notes: `run/notes/G2-r1p0-fixer.md`. Scratch: the seat's own (`stage scratch G2 --round r1 --part p0 --seat fixer`).
Nothing is committed; the stage's end does that.

**In one line.** Every finding of the verifier and the integrator that the client owns is mended at its cause, each
with a regression test seen failing without its fix, and each of the verifier's eight surviving breaks now fails a
test. The gate gives the verifier's verdicts again: 20 of 23 pass, and the three that fail hold only the faults their harness asks name, with no new fault.

## Mended

All under `yard/games/beast/client/`.

| Finding | Cause | Fix | Test |
|---|---|---|---|
| The money hidden under the deck drawer on the run page (verifier 1, LN294) | The run bar drew the money on its right, where the shell's Drawer opens | `views.tsx` `Bar`: health and money on the bar's left, as the fight bar has it | `test/run-pages.test.tsx` "the prize money in the bar" |
| The end card's one chalk mark cropped (verifier 2) | The card is drawn `xMinYMax slice`; a window wider than the plate cuts its top, and the mark stood at plate y 130 to 226 | `art.tsx` `endMarkAt`: the mark stands at the board's top left, below the cut, at every shape | `test/look.test.tsx` "draws the end card's one mark whole on the wall at every shape its window takes" |
| No boss's page by the stair in Acts 1 and 2 (verifier 4; story synthesis 6.1; packet section 4: "its picture and its rule") | The sheet pinned a page in the gate's act alone | `grid.tsx` `bossOf`, `bossPage`, `bossPageOf`, `titleLines`: every act's last stop has the boss's page, its name over its drawing; Act 3's keeps its number, and its drawing is SCP-3125's smear. Past plans keep it (`history.tsx` `PastPlan`) | `test/ahead.test.tsx` "pins the boss's page beside every act's last stop" |
| The bar named the next act while the last act's closing played (verifier 5, integrator 3) | The chapter read the observation's act, already the next | `Seam.closing` (`shape.tsx`); `seam.ts` `seamActAt`, `chapterAct`; `Dress.middle(o, act)` from both bars | `test/seam.test.tsx` "the chapter while a seam plays" |
| No caption over the fights of Acts 2 and 3 (verifier 5, integrator 5) | `FIGHT_LINES` read Act 1's pieces alone | `fixtures.ts` `FIXTURE_ROOMS`; `dress.tsx` reads both. Two of those lines are one sentence of four captions, so `beatsOf` says such a sentence in runs of whole clauses, at most three captions a turn | `test/dress.test.tsx` "say each room's way in over the fixture's later acts' fights" and "say a sentence too long ..." |
| SCP-3125's smudge not drawn in a fight (integrator 4; packet "It keeps its place", decision (c)) | Drawn in the scenes alone | `fight.tsx` `lensOn`, `lensSpot`; `art.tsx` `onLens`, `lensSmudgeSvg`: from the control room on, in the stage's top left, clear of every figure, intent and caption, as wide as a card at most; not in the run's last fight, where it stands in the yard | `test/fight.test.tsx` "SCP-3125 on his lens" |

## The eight surviving breaks

Each now fails a test; each was planted and seen failing.

| Break | Test |
|---|---|
| `pick-lift-zero` | `test/hand.test.tsx` "draws the fight's hand of nine at 1024 by 768 with a spine picked ...": the picked spine rises by `PICK_LIFT`, at least 16, and no other moves |
| `past-left-gone` | `test/history.test.tsx` "draw a past plan ...": its route walked past no hard room, so it held nothing. It now walks past every hard row |
| `gate-caught-hidden` | `test/rooms.test.tsx` "draws the gate's mark and how many it caught on the won run's end card" |
| `slice-seam-dropped` | `test/seam.test.tsx` "is kept by the slice from the step that tells it" |
| `drawer-words-gone` | `test/history.test.tsx` "are titled in the game's own words, every drawer a page opens" |
| `read-uncapped`, `read-any-been` | `test/history.test.tsx` "reads at most the videos a device keeps ..." |
| `behind-any-act` | `test/run-pages.test.tsx` "matches a stop walked past to a case of its own act alone" |

## The loops, on one build

- Both client typechecks are clean. The client suite passes 422 of 422 in 28 files (408 before).
- `pnpm gfx --game beast`: green in 276 s. 160 frames and 176 pictures, none failing. The facts pass reads 160 frames
  at five sizes, 26 of 26 plants. Shots read by eye: ending-card, deck-run, seam-1-2, run-1a, run-act2 and the
  Director's fight.
- `pnpm gfx:input --game beast`: the resize sweep is green on 7 screens, 3 of 3 plants caught. 46 specs pass. The rest race (`rest.spec`,
  "e1 at 0.96") failed 3 of 4 runs at this head. It failed alone with the lens smear taken out, with the later acts'
  captions taken out, and at the base `a66127700`, so it is not this round's change: ask `G2-rest-fade`. Its last run,
  alone, passed. The resize record and the facts are both of build
  `714269dd6054`.

## The gate

`pnpm yard check --stage G2 --game beast`, build `714269dd6054` (scratch `logs/gate-1.log`):

| Check | Verdict | Faults | Cause |
|---|---|---|---|
| `screen.clipping` | fail | 46, every one `screen.name-cut`, on the verifier's frames | ask `T7-name-slack` (harness) |
| `screen.glyphs` | fail | 5 `screen.glyph`, Starstruck on `marks` | ask `T7-onoff-starstruck` (harness), LN399 |
| `screen.installed-card-seen` | fail | 85 `screen.installed-card-unseen`, all on the 17 `moment:` frames | ask `T7-moment-installed` (harness), LN401 |
| the other 18 gate checks and both advisories | pass | | `screen.words-at-rest-fight` most 25 against 30; `screen.figure-size` least 36.7% |

## The carried rows

- **LN399** stands on `T7-onoff-starstruck` (harness).
- **LN400** is mended (unit fight). Its claim, the risen spine, now has a test (`pick-lift-zero`).
- **LN401** stands on `T7-moment-installed` (harness).
- **LN402** passes the check; two five-word names are still dealt, on `T7-name-five` (gameplay).

## Asks

None filed. Open and named here: `T7-name-slack`, `T7-onoff-starstruck`, `T7-moment-installed`, `G2-rest-fade`,
`G2-money-covered` and `G2-seed` (harness); `T7-name-five`, `G2-gate-crowd`, `G2-gate-row`, `G2-seam-state` and
`G2-cell-act` (gameplay). No ask to graphics is open.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| A sentence too long for three captions is said in runs of whole clauses, a run a turn, so a run may end on a comma | Four captions at once | `CAPTION_LINES` is three; the meeting room's and the gate's ways in are one sentence of four | `dress.tsx` `clauseBeats` |
| The boss's page carries the boss's name over the stand-in drawn in code | The painted figure | The sheet is one picture drawn in code, which cannot hold a painted file | `grid.tsx` `bossPageSvg` |
| The smudge narrows where the room is short, down to 36 wide, and is not drawn where it fits nowhere | A card's width always, over a caption or his head | Packet: never on a figure, intent or caption. At 1024 the captions span the top | `fight.tsx` `LENS`, `lensSpot` |
| The end card's mark moves down below the cut | Showing the plate's top (`xMinYMin`) | That cuts his feet and the floor | `art.tsx` `endMarkAt` |

## Done, and open

**Done:**

- Six findings mended at their causes, each with a regression test.
- Eight breaks, each now failing a test.
- `pnpm gfx` green. Its shots were read.
- LN400's claim now has a test.

**Open** (worst first):

- The front gate with three or more hard rooms walked past has no fight a player wins (asks `G2-gate-crowd`,
  `G2-gate-row`, gameplay; the integrator's finding 2).
- On three acts a cell of an earlier act shows the wrong days (ask `G2-cell-act`, gameplay).
- `screen.clipping`: 46 names 1 to 1.7 px past their box (ask `T7-name-slack`, harness).
- `screen.glyphs`: Starstruck on or off (ask `T7-onoff-starstruck`, harness; LN399).
- `screen.installed-card-seen`: the moment frames (ask `T7-moment-installed`, harness; LN401).
- The rest race in `rest.spec`, at the base too (ask `G2-rest-fade`, harness).
- A reload on an act's first day states a seam it does not draw (ask `G2-seam-state`, gameplay).
- Two five-word card names are dealt (ask `T7-name-five`, gameplay; LN402).
- A real device's video keeps no seed (ask `G2-seed`, harness).
- `screen.money-always-shown` does not see a drawer over the money (ask `G2-money-covered`, harness). The client's own
  defect is mended.
- SCP-3125's smear is drawn in fights and scenes, not yet over the run page's picture or his block (packet: "a fight,
  the plan, home"). There the key card stands where the smear sits.
- The lookers' pass by mouse at two sizes is the look rounds'.
