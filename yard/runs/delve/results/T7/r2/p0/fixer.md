# T7 r2 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 2, part 0. Lane: graphics (`yard-trunk-lanes/graphics`), on
8bdc8dd32. My changes are uncommitted, for the stage's end. Paths are from the lane's `yard/` folder unless they start
with `art-runs/`. `fx2/` is the session scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx2/`.

**In one line.** Every finding of the three lookers that lies in delve's client is fixed at its cause, each with a test
that fails without its fix. What lies in the shell or the content pack is filed as asks. Every gate and advisory of the
stage passes on one build, `screen.hand-veiled` included. `art.screens` (band) is out on 11 of 20 screens, the same
screens as round 1.

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| Rules 1 (worst 3): a winning Work drew the reward's actions over the course as live buttons named TAKECARD and MECH | `fight.tsx`: the fight's other actions come from the presented page's own observation, as on every other page, and are named by the engine (`store.nameOf`) | `rendered.test.tsx` "a winning Work's replay" |
| Rules 2 (worst 3): W under the new run's intro worked the hidden first turn | `fightKeys` takes no key while `m.shell.intro` is set. The shell's own guard is ask `T7-intro-keys` | `rendered.test.tsx` "the keys under the run's introduction" |
| Screen 1, 2 (worst 3, 2): `screen.hand-veiled` failed; ten cards at 1024 hid each card's right 18 px | `handSlots`: a card lies over its left neighbour by at most its frame (`FAN_COVER`, 6 px). A crowded hand draws smaller cards, laid out at full size and scaled, so names still fit. Hovered, a card stands at full size | `fight.test.tsx` "a full hand" (5 sizes); `rendered.test.tsx` "a crowded hand" |
| First-timer F1, rules 3 (worst 3): the forecast never showed a move the row takes away | `turn.tsx`: `Outcome.foes[].lost` reads the lost move from the forecast's after-state. The foe's after tag shows the lost-move glyph, and its words say so | `rendered.test.tsx` "a move the row takes away" |
| First-timer F2 (worst 3): at 1024 the face's chips wrapped under the laid card | `course.tsx` `RowMarks`: one line, scaled to fit over the block and its gaps (`rowMarksScale`). The fire mark never wraps inside the row either. A Work's replay at 1024 showed it wrapping | `rendered.test.tsx` "keeps the marks over the face on one line…" |
| Screen 4 (worst 2): a plate's bar ran 16 px out of its plate with three foes at 1024 | `fightLayout`: a crowded fight's foes move toward Wren before a place gets narrower than 160 px. `plateScale` sets each foe's plate at the largest scale whose health row fits | `fight.test.tsx` "a foe's plate" (3 and 4 foes, 5 sizes) |
| Rules 4 (worst 2): nothing said a thing on the face covers the seam | `course.tsx`: before Work the face's mark says the card will cover the seam. Once a wall stands there, the dashed seam chip keeps the ore and says the ore is covered. `faceCover` leaves out the Fell's Lampstone, which moves beside the course | `rendered.test.tsx` "a thing built on the seam's face" |
| First-timer F3, rules 9 (worst 2): a told wolf stood half the stage long and grew when the elite fell | `fightLayout`: a common foe stands no larger than it would in a pack of three. An elite or a boss may fill its place | `fight.test.tsx` "a foe's size" (5 sizes) |
| First-timer F5 (worst 2): Names did not label the plate's marks, and names were white on the Salt's pale ground | `MarkView` prints the glyph's name under the mark when Names is on. A foe's head takes the keyline ink on the Salt and the Hall | `rendered.test.tsx` "Names" |
| Screen 3 (worst 2): a card's tooltip lost after its rarity corner | Ask `T7-tip-nested` (the shell's `Tip.tsx`) | none in this lane |
| Screen 5: sentences ran together in Gill Sans ("You'reWren.Where") | `skin.tsx` `SANS`: the words' face is Gill Sans with its spaces drawn from the system's Gill Sans, a run of their own that no kerning pair reaches. Measured "light. You" at 69.2 px before, 74.2 px after (the sum of its parts) | `look.test.tsx` "draws its words in a face whose spaces no kerning pair closes" |
| Screen 6, rules 6: a dragged card outlined no block, and a block under a dragged Rubble invited it | `Course` reads the dragged card from the shell's drag store (its uid only), as it reads a picked card. A block a held card can go to says "It can be laid here." A press on a card no block takes says why and picks nothing up | `rendered.test.tsx` "a card dragged over the course" (2 tests) |
| Screen 8: the frame `reward-raised` held no raise | `facts.tsx`: the frame is the reward with a `press:<key>` tag, which `place` sends, so the page keeps its raised tile | `rendered.test.tsx` "the frame of a forge's raise" |
| Screen 9: Pick and Mattock wore one seam on the course (and Chisel and Read the Grain one tier) | `windowGlyph`: the Mattock wears `ore` (it digs twice as deep), a far hit wears `reach` | `fight.test.tsx` "gives each card of the starter a glyph of its own on the course" |
| Screen 10: the Tor's Guard of 10 stood past its shield | `guardSize`: two digits or more stand smaller. The Salt's after tag now stays inside its plate at 1024 (photographed) | `fight.test.tsx` "sets a Guard of any size inside its shield" |
| Rules 5: a standing wall's mend was not forecast, and its hover read at its own tier | `Outcome.walls`. A dashed `→ N` chip on the wall. Its hover reads at the tier the row raises it to | `rendered.test.tsx` "a standing wall's mend" |
| Rules 7: "RISE / Rise: each point…", and the Thaw's hover named its move twice | `statusWords` drops the name the title already gives and ends with a stop. `intentLine` names the move once (`foeWords`) | `fight.test.tsx` "words a status's chip…" (updated); `rendered.test.tsx` "a foe's words" |
| Rules 8: the reward's Skip and a told arrival's figure had no tooltip | Both have one now | `rendered.test.tsx` "a tooltip on every control and figure" (2 tests) |
| Rules 10, first-timer F6: the bear's stand-in read as box-built, or as a horse | `art.tsx` `bear`: one rounded mass with a hump, round ears, a short snout, short legs and no tail (`fx2/bear/sheet2.png`) | `look.test.tsx` "draws the bear's stand-in as a bear of its own" |
| First-timer F7: Rise unexplained on the first intent; "Fires once" over a large 2 | A status part's chip says what the status does. A fire mark's title names its tier ("Fires at bluesilver"), and its line says "each at" when every fire is at that tier | `fight.test.tsx` "says what a status does on the intent that brings it", "names the tier its number shows…" |

Each of the 30 fixes was taken back alone in the lane, its test run, and the file put back: each time the test failed
(`fx2/tools/unfix.py`, `fx2/tools/unfix.json`, `fx2/unfix.log`). The client's tests: 172 pass (132 before).
`tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

On the built page, by mouse and key at 1440x900 and 1024x768 (`fx2/tools/live.ts`, `fx2/live/`): a winning Work's
replay draws no button of the reward. W under a new run's intro changes nothing. A card dragged over block 1 outlines
the four blocks that take it, and the drop lays it.

## The loops and the gate, on one build

- `pnpm gfx --game delve`: the typechecks, the shell's tests and the build pass. All 49 frames pass (61 pictures). The
  facts are read at five sizes (245 pages). The loop is red only on the 10 plants that need a pending choice
  (`T7-plants-no-choice`), as in round 1.
- `YARD_GFX_PORT=4961 pnpm gfx:input --game delve`: the resize sweep passes (6 page kinds, 3 plants caught), and 10 of
  11 specs pass. `play.spec` fails at the OFF step (`T7-play-off-still`), as in round 1. In two of four runs it failed
  earlier, at "a figure flashes when hit". The run's random seed opened Wolves at the Fold with Howl, so no blow
  landed (ask `T7-play-flash-seed`).
- `node games/delve/art/screens.ts` wrote 20 screens to `art-runs/yard-delve/final/print/screens/`.
- `pnpm yard check --stage T7 --game delve`: every gate and both advisories pass on 245 pages (`fx2/gate-2.log`).
  `art.screens` (band) is out on 11 of 20 screens:
  - The Salt: 1024 14.3, 1280 12.8, 1440 11.5, 1920 10.7 (lines 12.1, 11.4, 11.2, 10.5).
  - The Hall at 6 blocks: 1024 14.3, 1280 12.2.
  - The Hall at 8 blocks: 3.56 to 3.73 hues, against 3.83.
  - The Fell passes at every size.
- The gate wrote its verdict into the lane's `runs/delve/verdicts/T7.json`, an untracked file outside my paths. I moved
  it to `fx2/runs/delve/verdicts/T7.json`. The run's own `verdicts/T7.json` is untouched.

## Asks filed

- To harness:
  - `T7-cover-wrapper`: `liftOver` lifts an element that holds another card.
  - `T7-tip-nested`: a tooltip is lost after an inner anchor.
  - `T7-intro-keys`: keys and Ctrl+Z reach the game under the intro.
  - `T7-shell-words`: the rarity words, "ELSEWHERE", and Names on card faces.
  - `T7-off-pace`: OFF holds a Work about as long as LIGHT.
  - `T7-play-flash-seed`: play.spec's motion step depends on the seed.
- To gameplay: `T7-prop-on-fell`. Set a Prop is offered on the Fell, against synthesis 13.6.

No ask to graphics is open.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A crowded hand draws smaller cards (88% at ten cards at 1024), each laid out at full size and scaled | Keep 96 px cards that overlap by 18 px | The overlap hid the numbers. At 84 px laid out, three names broke. Scaled, every name and number shows (`fx2/shots/hall-8@1024x768.png`) | `FAN_COVER` and `handSlots` in `table.tsx` |
| A crowded fight's foes move toward Wren, and plates scale | Plates as wide as their places | At 1024 with four foes a plate was 110 px. Now 250/250 fits (`fx2/shots/encounter-delve_fight_18@1024x768.png`) | `FOE_SLOT_MIN`, `plateScale` |
| A common foe is sized as if in a pack of three | Each foe sized to its place | Size read as threat: a 20-health wolf outsized a 112-health elite | `COMMON_PACK`, `FigureShapes.heavy` |
| The words' face takes its spaces from another run of Gill Sans | Turn kerning off for the page (no hook in the shell) | The same face, with whole spaces | `SANS` in `skin.tsx` |
| Mattock wears `ore` and Chisel `reach` in the card window | A new glyph each | No two starter cards share a glyph on the course, and no glyph is added | `windowGlyph` |
| The act seam (first-timer F4) is not built here | An act card over the first fight of a new act | The seams' panels are the story's, judged by a reader under LN34. A panel over act 2 and act 3 fights would also cover the encounter frames and play.spec | Build `Views.over` with a card between acts |
| I did not play whole runs by mouse | Play two runs | The lookers play the slice at two sizes next. I checked each live fix on the built page | Play a recorded run |

## Open, worst first

1. **`art.screens` (band): 11 of 20 out** (worst 2): the Salt at four sizes and the Hall at 6 blocks at two sizes are
   over the busy line. The Hall at 8 blocks is under its hues at every size. This is the band round's work.
2. **`pnpm gfx` is red on 10 plants, and `gfx:input` on `play.spec`** (worst 2): the harness's asks
   `T7-plants-no-choice`, `T7-play-off-still`, `T7-play-flash-seed` and `T7-play-loses-first`.
3. **Nothing on screen marks the act seam** (worst 2, first-timer F4): see the decision above.
4. **A card's tooltip is lost after its rarity corner** (worst 2): `T7-tip-nested`.
5. **Carried from round 1, each waiting on the shell** (worst 2 and 1): `T7-glyph-break`, `T7-card-text-fill`,
   `T7-keyline-walk`, `T7-drag-resize`, `T7-settings-tip`, `T7-title-pages`.
6. **Small things** (worst 1):
   - A told wolf that shies shows "Loses its move" on two turns running, and nothing says why.
   - The Great Tor's fight opens with "Something stirs out in the dark" before any card is laid.
   - OFF's pace (`T7-off-pace`).
   - The shell's rarity words and "ELSEWHERE" (`T7-shell-words`).

## Left

- `pnpm game --game delve` was not run. No file the client imports outside `client/` changed.
- No recorded run was played after these fixes. The engine and the recorder are unchanged.
- Routed to other stages:
  - the run layer of the story's own (A1, LN28);
  - the forge offer's card name and the rule id in `canPlay` (A1, LN36);
  - the stand-in foes, the Tor's slab among them (G1, LN22);
  - the chassis's narration words (`T4-tier-word`, `T5-chassis-text`);
  - the play server's chooser (`T7-play-chooser`, `T7-variant-titles`);
  - the client's tests in a loop (`T7-client-tests`, `T7-delve-typecheck`).

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- Taken:
  - LN25: `marks` and `opening` are unchanged (`engine.tsx` untouched).
  - LN31: its checklist holds. A refused drag now says why on the block as well.
  - LN33: the intro is unchanged, and `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: every new line is a whole sentence ("It can be laid here.", "Take no card. Your deck stays as it is."), and
    a status no longer repeats its name.
  - LN9 and LN7: the bear's stand-in is no longer built from boxes.
- Not mine: every other row. Each is placed at another stage.
