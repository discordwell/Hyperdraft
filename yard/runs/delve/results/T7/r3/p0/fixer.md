# T7 r3 p0: fixer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 3, part 0. Lane: graphics (`yard-trunk-lanes/graphics`), on
bee566043. My changes are uncommitted, for the stage's end. Paths are from the lane's `yard/` folder unless they start
with `art-runs/`. `fx3/` is the session scratchpad's
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx3/`.

**In one line.** Every finding of the three lookers that lies in delve's client is fixed at its cause, each with a test
that fails without its fix (34 fixes, `fx3/unfix.log`). Every gate and both advisories of the stage pass on one build.
`art.screens` (band) is out on 13 of 20 screens, 2 more than round 2.

## The build to play

From the lane's `yard/` folder (the loops built `packages/shell/dist/delve`):

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860
```

## What was done

| Finding | Fix | Test (fails without the fix) |
|---|---|---|
| Screen 1 (worst 3): an arrival popped in after the Work, the foes standing jumped, plates stood 115 px from their figures, the told wolf drifted past the window's edge | `table.tsx`: `rosterOf` lays out the page's foes and, during a step, those the newest page of the same fight holds, so the arrival walks in on its `arrive` beat. Foes are centred as a group of those standing and those announced (`group`), so an arrival takes a kept place. `waitingOf` drops a waiting figure once its foe has come in. Waiting figures stand short of the edge by the exit slide. `fight.tsx` `useGlide`: a foe's parts glide after a figure that walks inside one fight | `fight.test.tsx` "walks it in while the Work plays, and moves no foe already standing" (1024, 1440). Live: `fx3/arrival/` (the arrival seen 1 s before rest, nothing moves after rest, plates with figures) |
| Rules 3, first-timer F1 (worst 3): "Bite: hits you for 0" | `intentOf`, `intentLine` read `IntentView.nothing`: the lost-move chip with no number, and why (`NOTHING_LINE`) | "shows a move that will do nothing as the lost-move chip with its reason" |
| First-timer F2 (worst 3): a laid Light the Room showed "LIGHT THE" at 1024 | `course.tsx` `laidBox`: a laid card is laid out no narrower than a hand card and scaled to its block | "is laid out no narrower than a card in the hand, and scaled to its block, at every size" |
| Screen 2, first-timer F4 (worst 2): with Names on, names fell under the plates | `fightLayout(…, names)`: plates 52 px taller with Names on. `lineScale` counts each name's width and line. Marks print a short name. The line is in the plate's ink (a status chip's name was pale on pale paper) | "Names on a foe's plate" (5 sizes); "prints a status chip's name in a foe's plate in the plate's ink". Live: `fx3/names/` (6 frames, 5 sizes, 0 names out of a plate) |
| Rules 1 (worst 2): a light in the Salt changed each bite from 15 to 12, unforecast | `turn.tsx`: `Outcome.foes[].hit`, the after-state's hit when the row changes a shown move. The after tag shows it (`VALUE.afterHit`, in `truth`) | "forecasts on the foe's tag what its move hits for once the Work is done" |
| Rules 2 (worst 2): a card right of the winning blow had no mark; the face promised a dig; told chips said they still come | `idleOf` marks each card of the row that never fires (`unfired`). The face's chip says nothing is dug. `waitingWords` says a winning row cancels what waits | "marks each card that never fires…"; "says a row that ends the fight cancels what waits" |
| Rules 4, first-timer F10 (worst 2): Act 2 and a boss fight opened with nothing on screen | `slice.tsx` `openingOf`: a step that logs `actStarted` keeps an opening ("Act two", "The Salt"), and a new boss fight its boss's name. `fight.tsx` `OpeningCard` stands over the stage for 3.2 s, takes no press and covers no control | "names the act and its place over the stage when a step begins an act…"; "names a boss as its fight opens" |
| First-timer F3 (worst 2): the front wolf's night mark promised a lost move | `marksOf`: a night thing in the light on the Fell says a light costs it no move | "promises a lost move to exactly the foes a light laid now takes a move from" |
| First-timer F5 (worst 2): two told wolves merged, chips one over another | Waiting figures stand half a figure apart. Each chip stands a chip higher than the one before | "stands two or three apart, their chips clear of each other" (5 sizes) |
| First-timer F6 (worst 2): the written wave came in unannounced | `waitingOf` stands each foe of the fight's wave tell (`scene.tell`) at the rim: "It comes in at the end of this turn, once the foes have acted." | "holds the foes of a wave the fight's tell says come in at this turn's end" |
| First-timer F7 (worst 2): a click on a full block with a card held lifted the laid card | While a card is held, a refusal stands over each laid card and says why | "says why the laid card's block refuses it, over the laid card, and only while a card is held" |
| Rules 5: a frozen block's words gave one turn too many | `FROZEN_LINE`: "Nothing can be laid here this turn. It thaws when the turn ends." | "says it thaws as this turn ends, and is free once the turn has ended" |
| Rules 6: a flat Raise the Fold's stand was not forecast | `Built` draws "→ N" on a flat wall the Work stands again | "is forecast on its block with the health it stands with" |
| Rules 7: a fight opening on a tell gave no reason | A waiting arrival's words add the act's carried noise when `carried > 0` | "says the act's noise carried into the fight is why one waits" |
| Screen 3: a raise moved the run page 97 px | `Local.raised.offers`: the forge keeps the columns and rows it had before the raise | "keeps the forge's box: its columns and its rows" |
| Screen 4: two-line titles centred inside buttons | A card's button sets its text at the left (reward, course) | "sets its title at the left inside a button, as it is set in the hand" |
| Screen 5: the Hall's lantern stood behind the first intent | `art.tsx` `hallSun`: the caged sun hangs at 29% of the width | "hangs clear of every figure and every foe's intent" (5 sizes) |
| First-timer F8: words not shown yet | The face: "These rings are your noise. Each ore you dig adds to them…". Fire marks: "Fires at tier 2", "(bluesilver)", what a tier does. The forge: "A raised card stays raised…". Wren's tag counts the snaps | "speaks of the noise by digging…"; "says on Wren's tag that foes snap back…"; "names the tier its number shows…" (updated) |

Two of my own mistakes, caught before the loops and not counted as defects: the glide moved a new fight's foe from the
last fight's place (it is keyed on the fight and off on a frozen page, at Instant and with motion off), and the first
names' width was too small (found by the live check).

The client's tests: 207 pass (172 before). `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.

## The loops and the gate, on one build

- `pnpm gfx --game delve`: typechecks, shell tests and build pass. All 49 frames pass (61 pictures). Facts read 245
  pages. Red only on the 10 plants that need a pending choice (`T7-plants-no-choice`, answered on the trunk by HG).
- `YARD_GFX_PORT=4991 pnpm gfx:input --game delve`: the resize sweep passes (6 page kinds, 3 plants caught). 10 of 11
  specs pass. `play.spec` fails at the OFF step (`T7-play-off-still`, answered on the trunk by HG), as in rounds 1 and 2.
- `node games/delve/art/screens.ts` wrote 20 screens to `art-runs/yard-delve/final/print/screens/`.
- `pnpm yard check --stage T7 --game delve --runs fx3/runs`: every gate and both advisories pass on 245 pages
  (`fx3/gate-2.log`). `art.screens` (band) is out on 13 of 20.

## Asks filed

- `T7-presence-walk` (harness): the shell counts a figure present while it walks to a new place, so a game's parts
  jump ahead of it; delve glides its own after an estimate of the walk.
- `T7-undo-said` (harness): an Undo is not announced in the live region.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Foes stand centred as a group of those standing and those announced, so two wolves stand left of centre with the wave's place open | Centre the foes standing, and move them when one comes in | `fx3/arrival/`: nothing moves after rest at 1024 and 1440 | `group` in `fightLayout` |
| A foe's parts glide after a figure that walks, on the client's estimate of the director's walk | Hide them while it walks, or wait for the shell | The plates jumped 115 px ahead. Ask `T7-presence-walk` | `useGlide` in `fight.tsx` |
| Names on makes plates 52 px taller, and marks print one word each ("Front", "Dark", "Snaps") | Keep the plate, and let names spill | A crowded plate at 1024 needs three rows with names | `NAMES_ROOM`, `markName` |
| The act's opening is a 3.2 s title over the stage, with no story line | The shell's `views.over` panel (a press to go on), or the act card's line | A panel stops play and the frames; the story's lines wait on a reader (LN34) | `OpeningCard`, `openingOf` |
| A move that will do nothing is the lost-move chip with why | Its glyphs with no number | A hit glyph with no number still reads as a hit | `NOTHING_LINE`, `intentOf` |
| A changed hit is forecast only for a move already shown | Forecast every lit foe's move | Showing it would reveal a hidden intent by laying and lifting a light | `hitOf` in `turn.tsx` |
| The wave's foe waits at the rim as a figure | A chip with no figure | It reads as the told arrivals do; it costs the Fell at 1024 its band (12.6%, line 12.1%) | `waitingOf` |

## Open, worst first

1. **`art.screens` (band): 13 of 20 out** (worst 2). Round 2's 11, plus the Fell at 1024 (12.6% over 12.1%: the wave's
   waiting figure at the rim) and the Salt at 2560 (10.8% over 10.7%). This is the band round's work.
2. **`pnpm gfx` red on 10 plants, `gfx:input` on `play.spec`'s OFF step** (worst 2): both answered on the trunk by HG
   (`T7-plants-no-choice`, `T7-play-off-still`), which this lane has not taken.
3. **The Pail's stone on a foe that came in this turn** (worst 1, looker-rules open 1): its lost move is forecast for a
   foe the observation still holds a move for; I did not prove the case of an arrival whose move is the one after next.
4. **Cards that share a picture or a glyph** (worst 1, first-timer F9): Cairn and Hone, and Drive Home, Dazzle and
   Sledge. The pictures are the art run's (LN22); the glyph set has no glyph to tell them apart.
5. **The lost ending is one line** (worst 1, first-timer F10). A stone wolf still snapping back is the rule
   (`course.snaps`), not a defect.

## Left

- LN37's changes need the trunk's HG in the lane (`figures(o)`, `words.block`, the shell's unread stamp, the loops).
  The lane is at bee566043 and I do not merge. Its item 5 (`hall-8` at 1024 in `screen.hand-veiled`) the HG check reads
  as the measure's (`T7-cover-wrapper`).
- `pnpm game --game delve` was not run. No file the client imports outside `client/` changed.
- I did not play whole runs by mouse. I checked the arrival and Names live on the built page.
- Waiting on the shell: `T7-tip-nested`, `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize`, `T7-off-pace`,
  `T7-shell-words`, the Hard tooltip (answered on the trunk by HG).
- Routed to other stages: the run layer of the story's own and gold (A1, LN28); the forge offer's card name and the
  rule id in `canPlay` (A1, LN36); Set a Prop on the Fell (`T7-prop-on-fell`); the stand-in foes (G1).

## Late notes

I read LN1 to LN36 at the start. LN37 and LN38 were added while I worked; I read them, and the file held LN1 to LN38
at my last read.

- Taken:
  - LN25: `marks` and `opening` are unchanged.
  - LN31: its checklist holds, and a refused lay over a laid card now says why too.
  - LN33: the intro is unchanged; `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: every new line is a whole sentence ("It thaws when the turn ends.", "Your row as laid ends the fight, so it
    never comes in."). No story line reaches the screen.
  - LN7, LN9: no new picture, and no word that pulls one game's look.
- Not mine:
  - LN37: it waits for the lane to take the trunk.
  - LN38: the gameplay lane's.
  - Every other row is placed at another stage.
