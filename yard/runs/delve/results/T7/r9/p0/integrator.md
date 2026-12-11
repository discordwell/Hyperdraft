# T7 r9 p0: integrator

Stage T7 (the slice) of `delve` (*The King Below*), round 9, after the owner's send-back (LN44, LN48, LN70). Lane:
graphics, at `yard-trunk-lanes/words`, branch `yard/delve/T7`. Head `3bf9d80f3`. Paths are from the lane's `yard/`
folder unless they start with `docs/` or `art-runs/`.

## Result

- **The units joined.** I committed the nine units' work as ten checkpoints, one per unit plus the architect's contract
  (`6ed1f3a27` to `004144e7f`). The client typechecked and its suite was green as the units left it.
- **The trunk merged in** (`6be6f3222`, no conflicts). LN114 puts two new gates on this round, and only the trunk's
  harness holds them.
- **The loops at the head.**
  - `pnpm gfx --game delve` is green in 259 s (59 frames). The budget is 6 minutes.
  - `pnpm gfx:input --game delve`: 36 of 37 pass. The one red is the play spec's "a figure flashes when hit". That is a
    harness spec gap (ask **T7-flash-turn**, below).
- **The gate.** `pnpm yard check --stage T7 --game delve --record` at `426f98daa`: every gate passes except
  `screen.harder-way`, which fails on content (ask T7-elite-pay, A4's).
  - Passing: `art.screens` (band, 40), `page.every-card-renders` (9,760 pages), `page.says-true` (108,970 claims),
    `screen.clipping`, `dress`, `figure-size`, `glyphs`, `hand-veiled`, `intro-pictured`, `pending-choice`,
    `resize-sweep`, `text-contrast`, `text-size`, `truth` and `words-at-rest-fight`.
  - `screen.map-shows-ahead` and `screen.scene-shown` read 0, because delve declares no map.
  - Advisories that fail: `page.look-alike` (ask **T7-width-opening**) and `words.cold-read-list`, which reads 0 (ask
    **T7-cold-read-seat-2**).
- **Asks answered**, all 14 open asks to graphics: T3-moves-order, T3-lamp-beside, T4-drive-op, T4-road-ops,
  T4-pack-names, T4-tier-names, T5-alone-line, T5-ring-half, T4-beside, T5-lightroom-leaves, T5-frames-starter,
  T5-beside-marks, T5-loosed-beat and T5-fold-chip.
- **The build to play** is `packages/shell/dist/delve`, the gate's build `c102c52aa6cb`. Serve it from `yard/` with
  `node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860`. I left no server or browser running.

## What I found and mended

Each defect has a regression test that fails without its fix (shown by putting the old code back).

1. **Every fight drew the missing picture's box** (`client/art.tsx`). `stage.backdrop` handed the shell a URL where the
   shell reads an art key, so the lookup failed and the shell drew `missing`. It now passes the key. `look.test.tsx`
   used to read the URL and passed. It now reads through the shell's own `backdropSource`. It was red before the fix.
2. **The forge's names were unreadable** (`client/views.tsx`). The voxel skin's button ink is dark, for mustard, and the
   forge's tiles have no fill. They now take the page's light ink. The gate's `screen.text-contrast` holds this.
3. **Struck Lode's ore was never shown** (T5-loosed-beat, second half; `client/course.tsx`). The block now shows a `+n`
   ore chip while Struck Lode fires. `rendered.test.tsx` steps the replay clock, and it was red without the chip.
4. **Names were too small with Names on** (`client/course.tsx`). The new count chip shrank Drive Home's marks row, and
   the Cairn's name read 6.7 px at 1024 by 768. With Names on, a marks row is now drawn whole. `names.spec` passes.
   `rendered.test.tsx` was red without the fix.
5. **A number was too small with Names off** (`screen.text-size`). The same row shrank to 0.61, and its count read 7.69
   px against a floor of 8. A row now shrinks no further than `MARKS_LEAST`, which is computed from the targets' text
   floor and the shell's box scale. `rendered.test.tsx` was red without the floor.
6. **`art.screens` failed** on 5 Stair screens and 12 figure outlines.
   - The shell drew a second keyline over the renders' own, so at 2560 a figure's edge was all keyline on the dark
     plates. `stage.keyline` is now `null`, which keeps the packet's "one keyline".
   - The Stair was composed on the eel stand-ins, teal on teal. It is now composed on its built crawlers (frame
     `salt-crawlers`), as the style composed it.
   - The result: 25 screens with 0 out, 15 scenes with 0 out, and 63 outlines (the weakest median 24.4).
7. **The run page read as a picture in a column** (B5.27-run-page), with 34% strong colour against the style's 71%.
   - The section now covers the page, with its slab's foot on the page's foot.
   - The forge and the caption stand on slabs of the section's shut stone.
   - The window stays clear of the forge at every size of the grid. Strong colour is now 75% to 83%.
   - `run-page.test.tsx` holds the geometry.

## LN114 (arrived at 14:05, taken)

- **`engine.pack.enter`**: enters from the pack with no row laid.
- **`facts.where`**: a laid card on its first block, a standing thing on its block, `beside`, and the pack's piles.
- **`VALUE.free`**: the blocks no laid card lies on.
- **Two claims:**
  - Each hand card's width (its only cost, the first glyphs on its face) `costs` that many `free` blocks on each of its
    lays.
  - The face's covered chip says the card on it `stays`. This claim is never made of a wall, which a foe can break in
    the Work's own step, or when the Work ends the fight.
- **The template's generated `test/pages.test.tsx`** is now the client's pages test. The run page's own tests moved to
  `test/run-page.test.tsx`. Before the change the test failed 2 of 3 (blind, no claims); now 3 of 3 pass.
- **`vitest.config.ts`** takes the template's 300 s timeout.

## Kept from r7 and the units, and why

- **The engine's shape, the layout and the gestures.** The mechanic's turn did not change (the architect's reading of
  LN43).
- **The units' rulings**, except where a gate above disproved one: the band, the keyline, the Stair's frame and the run
  page's layout.
- **The band under the hand** is now the place's last stratum (`--game-<place>-under`, packet section 4). It is no
  longer the bar's slab. The cut face is drawn from the stage's foot down, behind the plates, the course and the hand.
- **The built unit's packet lines** are added to `packet-voxel.md` (section 5, colours, section 9, section 13).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I merged the trunk into the lane mid-round | Leave the merge to the stage end | LN114 gates this round on two checks the lane's harness lacked. The merge had no conflicts, and the stage end merges anyway | Revert `6be6f3222` and drop LN114's work |
| The run section covers the page, with the forge on a stone slab at its right | The pages unit's section in a column beside the forge | Strong colour went from 34% to 75% to 83%. The style's run screen is 71%. The style composed it full-bleed | `Run` in `views.tsx` and `sectionFit` in `grid.tsx` as at `8460b501e` |
| The stage draws no keyline of its own (`stage.keyline: null`) | The skin's `INK.key` keyline over the renders' own | The packet says "One keyline". There were 12 outline faults at 2560, and none after | Set `stage.keyline` in `skin.tsx` |
| The Stair is composed on Crawlers (fight 10) | On Out of the Lake (eel stand-ins) | Eels: 3.53 to 3.64 hues against 3.83, and their outline lost. Crawlers pass | Move `composeTag("stair")` back to `salt-row` in `facts.tsx` |
| The hand's band is the place's under-ink | The bar's dark slab (r7) | Packet section 4: "the one under the hand is the place's own ground colour" | `band` background in `fight.tsx` |
| With Names on, a marks row is drawn whole | Floor the row at 0.74 | At 0.74 the 2560 name read 12.89 against 13, because the spec reads in whole pixels | `named` in `Course` |
| A marks row floors at `MARKS_LEAST` (0.65) and may reach over the gaps beside it | Shrink to fit, or wrap the row | `screen.text-size` failed at 0.61. A wrapped row lies under the card (the r2 fixer) | `rowMarksScale` |
| The cost claim is a lay's width of `free` blocks | Declare only the face's stays | The page has no energy, and a card's width is its only cost. 108,970 claims read, 0 wrong | `costSays` in `fight.tsx` |
| No `Msg` to restore the dug rows on a run page's frame | Change `shape.tsx` as the frames unit asked | It costs a shape change for a frame. Play draws the way taken | Add the Msg, then `frames.place` sends it |

## Asks filed

- **T7-flash-turn** (harness, `packages/shell/gfx/input/play.spec.ts`).
  - The spec checks the hit flash on the first turn end at LIGHT. Seed 20 opens with the Lampstone, a wall and a dig,
    and no blow lands through, so the director rightly flashes no figure.
  - A scratch copy that prints the flash in place of asserting it passed the whole spec: title, new run, fight,
    reward, run page and ending; undo; motion; save and continue; and the recorded run.
  - That copy is in my scratch folder, `probe/`.
- **T7-cold-read-seat-2** (harness, `harness/readers/words.ts`). The cold read seats only claude-haiku. The long-speech
  plant is the new three-screen intro read straight through, and opus, sonnet and codex rightly pass it. Same class as
  T7-cold-read-seat.
- **T7-width-opening** (gameplay, `mechanics/course/words.ts`). Every card's words open "Width N.", so
  `page.look-alike` reads 187 pairs.

## Late notes

I read them at the start, at each append to my notes, and before finishing: LN1 to LN114. LN112 to LN114 arrived
while I worked. LN114 is T7's and is taken. Each row is in the result.

## Open

- **`screen.harder-way` fails on content.** Delve's elites pay nothing seen beyond a plain fight (T7-elite-pay, A4).
- **The input loop's play spec fails on the flash** (T7-flash-turn, harness).
- **The cold read reads no line** (T7-cold-read-seat-2, harness).
- **`page.look-alike`** (advisory; T7-width-opening, gameplay).
- **Two Tempers may both read as counted** (T7-temper-counts, gameplay).
- **A run page's frame draws no way taken.** Its dug rows are local state that a save does not carry (my decision
  above).
- **Harness asks from the units**, still open: T7-pay-title, T7-card-metal and T7-browser-slot.

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768.
- The cast beyond the built batch (G1's): the stone, the Digger, the bear, Act 2's and Act 3's kinds, Keld's poses and
  the act-seam pictures. They are stand-ins in the packet's palette until then.
- The run layer of the story (A1's).
- **The stage end's `pnpm gfx` runs close to its budget.** The template's sweep takes about 230 s of the client suite,
  and the whole loop ran 231 s to 259 s against 360 s.
- **The sim's expert lost all 20 Regular runs of the play plan.** This is for the tuning stages (A2), not this lane.
