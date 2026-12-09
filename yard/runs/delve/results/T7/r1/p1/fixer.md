# T7 r1 p1: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1, part 1. Lane: graphics (`yard-trunk-lanes/graphics`), on
7737df31d with p0's uncommitted client changes. My changes are uncommitted too, for the stage's end. Paths are from the
lane's `yard/` folder unless they start with `art-runs/`. `fx1/` is the session scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx1/`.

**In one line.** Every finding of the three lookers in delve's client is fixed at its cause, each with a test that fails
without its fix. What lies in the shell is filed as seven asks to harness. The forecast now shows on every turn, and
each foe's marks stand under it in its plate. Every gate of the stage passes on one build. `art.screens` (band) is out on
11 of 20 screens (10 before).

## The build to play

From the lane's `yard/` folder (the loops below built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| R1, F1: the forecast is gone after the first Work (worst 4) | `engine.tsx`: the Work's last event, the row cleared, sets `fired` back to 0. `differ` now compares `fired`, so a count left standing is a fold mismatch. | `rendered.test.tsx` "the forecast, turn after turn" (2 tests, through the shell's own `createReplayer`); `engine.test.tsx` "a whole run on each difficulty…" fails on a stale count |
| S1, S6, R8, F5: marks in the intent's row; heads run together at 1024 | `fight.tsx`: the head holds the intent only. `FoeLine` draws the statuses, then the marks, in the plate under the health. `MarkView` draws the marks without frames. `table.tsx` `statusLine` and `lineScale` keep them inside the plate. | `rendered.test.tsx` "draws each foe's marks inside its plate"; `fight.test.tsx` "keeps a foe's intent inside its place…" (5 sizes) |
| R3, F2: the dig's take and the seam's ore lie under the laid card | `course.tsx` `FaceMark`: over a covered face, the forecast's row shows what the card digs (or the seam's ore). When the dig wakes something, a noise chip stands beside it. | `rendered.test.tsx` "says over the seam's face what the card laid there digs" (a Pick; a Mattock that wakes something) |
| R4: a "next" word with nothing next shows nothing | `turn.tsx` `idleOf` reads the course's `nothing` and `alone` from the forecast's own Work. `CourseTurn.idle` holds them, and the block's row shows a "Changes nothing" chip. | `rendered.test.tsx` "says over a block when its card's word…finds nothing there" |
| R9, F6: a laid card shows its own tier's numbers | `faceOf(…, firesAt)`: a raised card reads at the tier it fires at. Its tooltip begins "This Work raises it to X." and gives the course's text at that tier. | `rendered.test.tsx` "draws a laid card the row raises at the tier it fires at" |
| R2, F4: a shied wolf reads "Turned to stone. Hesitate" | `intentOf`: a lost move is the new `lost` glyph ("Loses its move"), with the line "It does nothing this turn." It names no cause and no move. | `fight.test.tsx` "shows a foe that loses its move as the lost-move chip…" |
| R5: no face says a card stands | `faceLine` adds a cairn (`stands`) for a card that stands. | `fight.test.tsx` "marks a card that stands" |
| R6: a built thing's hover does not say what it does | `blockWords` adds the card's own words. | `rendered.test.tsx` "says what it does when hovered" |
| R7, S4, F3, S14: titles cut; button words sit high | `skin.tsx` `SLAB`: the display face is Rockwell with its ascent at 0.86 and its descent at 0.14. Rockwell's capitals rise 0.748 of its size, past its ascent of 0.68 (measured in the loop's Chromium). Titles are now whole, and button words are centred. | `look.test.tsx` "draws its display in a face whose capitals stand inside a line box…" |
| S3: "+5" and "far" stand alone on a line | `held`: no-break spaces inside each group of a face line. A glyph and its number can still split, because browsers break around an inline svg whatever character touches it (ask `T7-glyph-break`). | `fight.test.tsx` "breaks a line only between its groups" |
| F7: the third wolf comes in at twice the size | `fightLayout` sizes each place for the fight's pack: its foes plus its waves (`packOf`). | `fight.test.tsx` "keeps a foe's size when the others fall" |
| F8: card pictures alike | `windowGlyph` chooses by what the card does, so the starter's stand-ins differ. | `fight.test.tsx` "gives each card of the starter a stand-in picture of its own…" |
| F11: forge row vanishes after a raise; drags select text | `slice.tsx` keeps the raise for its page (`Local.raised`). `Forge` shows a `RaisedTile` and keeps its row. The fight sets `user-select: none`. | `rendered.test.tsx` "keeps the forge's row after a raise…", "lets no drag select its words" |
| R10: figures have no tooltip | `FigureTip` over each figure gives its name, its health and what it will do. | `rendered.test.tsx` "gives Wren and each foe a hover over the figure" |
| S13: a hovered card in a hand of ten stays covered | `handCardBox`: the card under the pointer stands over the fan. It does not rise, so it never slides out from under the pointer. | `fight.test.tsx` "brings the card under the pointer over every other card of the fan" |
| S8: Wren walks through the front wolf | `beats.tsx` `wrensBlow`: a fire that passes the front foe by is a `throw`. | `beats.test.tsx` "throws a fire that passes the front foe by…" |
| S15: "Work" means two things | The after tag reads "Once your row fires: N health left. The foes act after that." It sits in the foe's status line, at its right. | (wording) |
| S10: Work's tooltip shows no W | The keycap shows once a key has been used, as every shell keycap does (`app/input.ts`). The gesture table now says so. | (comment) |

I took each fix back alone in a scratch copy (`fx1/tools/unfix.py`, 19 entries), and each time its test failed. The
client's tests: 132 pass (109 before). `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

New glyphs, drawn in code in the packet's inks: `lost`, `stands`, `idle`. The stand-in card pictures (glyphs in the
window, where the art run has no picture):
- Mattock: seam
- Sledge, Drive Home, Dazzle: hit
- Brace: guard
- Swing Through: twice
- Read the Grain: tier
- Set a Prop: width
- Cairn, Hone: stands
- Topple: batter
- Pail of Daylight: stone
- Muffle: noise
- Burst the Vein, Temper: spike
- Raise the Fold: wall
- Light the Room: lamp
- Struck Lode: ore
- Rubble: card

## The loops and the gate, on one build

- `pnpm gfx --game delve` runs the typechecks, the shell's tests and the build, and all pass. All 49 frames pass (61
  pictures). The loop is red only on the 10 plants that need a pending choice (`T7-plants-no-choice`), as before.
- `YARD_GFX_PORT=4951 pnpm gfx:input --game delve`: the resize sweep (6 page kinds) and 10 specs pass. `play.spec` fails
  at the OFF step (`T7-play-off-still`), as before.
- `node games/delve/art/screens.ts` wrote 20 screens to `art-runs/yard-delve/final/print/screens/`.
- `pnpm yard check --stage T7 --game delve`: every gate and advisory passes. `art.screens` (band): 11 of 20 out.
  - The Salt: 1024 14.3, 1280 12.8, 1440 11.5, 1920 10.7 (lines 12.1, 11.4, 11.2, 10.5).
  - The Hall at 6 blocks: 1024 14.2, 1280 12.2.
  - The Hall at 8 blocks: 3.56 to 3.73 hues against 3.83.
  - The Fell passes at every size (12.0 at 1024).
  - The marks and the face's chips now stand in the figure band, where they were above it or hidden. Framed marks gave
    13 out. Marks without frames brought it to 11.
- By mouse, with the live clock (`fx1/tools/turn2.ts`, 1440x900 and 1024x768): the after tags show on turns 1, 2 and 3,
  with no page error.

## Asks filed (to harness)

- `T7-glyph-break`: RulesText should hold a glyph and its number in one `nowrap` span.
- `T7-card-text-fill`: the card text should grow to fill a short face (S5).
- `T7-card-name-ink-2`: extends `T7-card-name-ink`. One-line titles are cut too, and the fit test cannot see ink.
- `T7-keyline-walk`: a dark double shows during a walk (S2).
- `T7-drag-resize`: the drag ghost moves away from the pointer on a resize (S9).
- `T7-settings-tip`: the ≡ button has no tooltip (S11).
- `T7-title-pages`: Continue after a lost run, the difficulty words, and a warning before a new run replaces a save
  (F9, F11).

No ask to graphics is open.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Marks stand in the foe's plate, without frames | Keep them over the head | L74, L140 (S1's overlap). The band went from 10 to 11 out of 20. | `FoeHead`/`FoeLine` in `fight.tsx` |
| A lost move shows a neutral "Loses its move" chip | Name the shy or the stone | The observation cannot tell them apart (`T7-mech-about`) | `intentOf`, `LOST_LINE` in `table.tsx` |
| A foe's place is sized for the fight's pack (foes plus waves) | One height for every foe | F7: a lone wolf grew to twice its size | the `pack` argument of `fightLayout` |
| Delve's slab sets its own ascent | Wait for the shell's name box | Titles and buttons are whole and centred now | `SLAB` in `skin.tsx` |
| Card stand-ins are drawn glyphs, not a painted batch | 19 cards through the art tool now | Card art is a later batch. The starter's stand-ins differ. | `windowGlyph` |
| A far hit is thrown | Step in to the front foe only | S8 | `wrensBlow` in `beats.tsx` |
| A hovered hand card comes forward and does not rise | Rise as well | A rise can flicker at the card's foot | `handCardBox` |

## Open, worst first

1. **`art.screens` (band): 11 of 20 out** (worst 2). The Salt at four sizes and the Hall at 6 blocks at two are over the
   busy line. The Hall at 8 blocks is under its hues at every size. This is the band round's work.
2. **A glyph and its number can still split across a line** (worst 2), until `T7-glyph-break`.
3. **Card numbers are the smallest text, and a third of each card is blank** (worst 2), until `T7-card-text-fill`.
4. **A dark double during a walk; Continue after a loss** (worst 2): `T7-keyline-walk`, `T7-title-pages`.
5. **`pnpm gfx` is red on 10 plants; `gfx:input` is red on `play.spec`'s OFF step** (worst 2): `T7-plants-no-choice`,
   `T7-play-off-still`, then `T7-play-loses-first`.
6. **Three foes overlap tail to head by up to 15% of a place** (worst 1). This was the integrator's choice, and the
   band's outline faults overlap it.
7. **The Hall's lantern stands behind a foe's intent; on the Fell, tall heads cross the horizon** (worst 1).
8. **With four foes at 1024 and an after tag, a status line can wrap to a third line below its plate** (worst 1). This
   happens only when an arrival joins a pack of three.
9. **The drag ghost on a resize; the ≡ tooltip** (worst 1): `T7-drag-resize`, `T7-settings-tip`.

## Left

- After these fixes, no person has played the slice by mouse at two sizes. That is the next lookers' job. I played
  turns by mouse with a script only.
- `pnpm game --game delve` was not run. No file the client imports changed.
- Routed to other stages:
  - the story's run layer (A1, LN28), the forge offer's card name and the rule id in `canPlay` (A1, LN36);
  - 12 stand-in foes (G1, LN22), and card art for the 19 stand-ins;
  - the chassis's narration words (`T4-tier-word`, `T5-chassis-text`);
  - the play server's chooser of workshop names (`T7-play-chooser`, `T7-variant-titles`);
  - the client's tests in a loop (`T7-client-tests`, `T7-delve-typecheck`).

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- Taken:
  - LN25: both hooks are kept, and `marks` and `opening` are unchanged.
  - LN31: its checklist holds. Nothing on screen says the first game's "Hesitate" now.
  - LN33: the intro is unchanged, and `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: the new words are whole sentences: "It does nothing this turn.", "Once your row fires", "It has 12 of 20
    health."
- Not mine: every other row is placed at another stage.
