# T7 r1 p1: looker-screen

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lens: the screen at every size of the grid, every
control and every state shown. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`). I changed no
code.

**In one line.** The slice plays by mouse from the title to an ending at 1440 by 900 and 1024 by 768, with no console
error, no clipped control and no blank on resize. Six defects show on the screen: foes alongside cover the train at
1024 by 768 and 1280 by 720, the Yard Bull's attack takes him out of the window, a drag marks no target, a laid Cinder
draws a bare flatcar, a long train shrinks to chips, and a car that sits out still looks like it runs.

## What I looked at

- **The build.** The lane's built client of the fixer's tree (`yard/packages/shell/dist/last-train`, `a7c251fd-dirty`).
  It is newer than every changed source. It matches the copy a sibling serves, file for file. I served my own copy and
  closed it after.
- **Played by mouse**, in the browser slot:
  - 1440 by 900, Regular, three runs.
  - 1024 by 768, Hard, with Settings > Names on.
- **What the play covered:**
  - Pages: the title, settings, new run, both intro screens, the chart, the reward, the deck drawer, and two losing
    endings.
  - Fights: the Yard Gate (one foe) and the Heelers (two foes alongside).
  - Controls: plays by drag onto a foe and up onto the ground, lays on flatcars, a Cinder picked up and laid, lift,
    undo, highball, and END TURN.
  - Beats, shot frame by frame.
- **Resize.**
  - The fight at nine sizes: the grid, plus 1366 by 768, 1600 by 1200, 2560 by 1080, 1180 by 820 and 960 by 640.
  - A fast sweep from 1024 to 2560 wide and back, shot at each step.
  - No blank, no pop, no page scroll, no control outside the window.
- **Every recorded frame at every grid size**, from the facts the gfx loop wrote for build `4bc898118749`
  (93 frames by 5 sizes), with my own sweep:
  - No control is clipped or out of the window.
  - No text overprints other text outside a card.
  - The least text is 10.1 px or more.
- **The other pages**, in the gfx shots: the shop, the water tower, the shed, the fitting taken, the reward and the
  chart with a Berth, the hook, the Town, ten flatcars, a hand of 15, highball and a foe aboard.

## Findings

Worst first. None stops a player.

1. **Foes alongside cover the train at 1024 by 768 and 1280 by 720** (worst 2; LN219, LN222, L57-figure-size).
   - Where: the Heelers (day 2 of Act 1).
   - The two Heelers overlap each other by about a third of a body: drop boxes 267 to 638 and 638 to 1008 at
     1024 by 768, about 370 px wide each.
   - Their heads and backs stand over the flatcars. In the hit pose the first Heeler hides Headbutt's car on
     flatcar 1.
   - Each Heeler's intent chips sit on its own back, beside the other's head.
   - At 1440 and wider they stand clear under the rail.
   - To see it: a run at 1024 by 768 that meets the Heelers. Lay a card on flatcar 1 and end the turn.
2. **The Yard Bull's attack step leaves the window** (worst 2; "Alive").
   - Where: the first fight, 1440 by 900, every foe turn. Seen in two runs.
   - When the bull hits the engine, his step goes left, away from the train. For two frames he is wholly or all but
     wholly off-screen, while "-5" lands on the engine.
   - The `blow` frames the gfx loop records show his hit, not his attack.
   - To see it: end the first turn and shoot the beats.
3. **A drag marks no target** (worst 2; L74, LN214).
   - While a card is dragged, its ghost (134 by 196 at 1440) covers the foe or flatcar under it. No plate, figure or
     flatcar is ringed.
   - The shell knows the target: `drags` in `yard/packages/shell/src/ui/drag.ts` holds it, and the ghost carries it
     as `data-drag-over`. The client draws nothing from it.
   - Delve's client reads the same store (`useDragged`, `yard/games/delve/client/course.tsx`).
   - With two Heelers overlapping, the player cannot tell which one a drop will hit before letting go.
   - To see it: drag Headbutt over the Heelers.
4. **A laid Cinder draws a bare flatcar** (worst 2; LN222, LN374, the brief's stand-in rule).
   - After a Cinder couples on, its flatcar looks exactly like a free one. Only the chip above it says otherwise.
   - `char.car_cinder.idle` and `char.car_ear_tag.idle` have no final (`run/art-handoff.md`, "Still to paint"), and
     the slice draws no stand-in in their place.
   - To see it: highball in the first fight. Pick up a Cinder from the next hand and press flatcar 3.
5. **A long train shrinks to chips** (worst 2; LN290, LN221, LN222).
   - Where: `fight-ten-flatcars` at every size.
   - Each car stands 44 px at 1440 by 900 and 30 px at 1024 by 768, under the 64 by 51 chip that names it. The
     engine stands 63 px and 42 px.
   - The caboose's Drag chip covers most of the caboose.
   - The lower 40% of the stage is empty ground.
   - The fixer's `HERO_LEAST` raised only Daisy.
6. **A car that sits out still looks like it runs** (worst 1; L74, LN222).
   - Where: the first fight, turns 2 to 4, at 1440.
   - With Drag 2, both coupled cars sit out, and only their chips dim. The car pieces stay bright, so by eye the train
     is fully running.
   - The only other sign is the Drag count on the caboose.
7. **The Devil's intent chips stand on his chest** (worst 1). Where: `encounter-a3_devil`. The verifier and the fixer
   saw it, and it is still there.
8. **A foe aboard's plate covers the Heeler's head** (worst 1).
   - Where: `fight-three-places` at 1440 by 900.
   - The plate of the foe aboard (e1, x 713 to 833, y 361 to 437) stands over the Heeler's head. The verifier and the
     fixer saw it, and it is still there.
9. **Names on names only the foes' chips** (worst 1).
   - Settings says "Writes each symbol's name under it".
   - With it on, only intent and status chips get a name.
   - These keep none: the Heat chip, the boiler gauge, the draw, discard and Cinders counts, the caboose's Drag chip,
     the highball, and the bar's money and day glyphs.
   - Seen at 1024 by 768.
10. **The replay draws two turns at once** (worst 1).
    - After END TURN at 0 energy, the highball (cost 2) shows while the gauge reads 0.
    - At the Heelers, the new hand of five was dealt while the gauge still read 1.
    - Seen at 1440 on turn 2, and at 1024 on the Heelers' turn.
11. **The intro picture runs under the run bar** (worst 1).
    - Where: both intro screens, at 1440 by 900 and at 1024 by 768.
    - The picture's top is at y 30, and the bar ends at 36, so the frame's top border is hidden.
12. **"Scrip" on the chart's stops** (worst 1; B5.21-words).
    - The stop tooltips read "The Brand Inspector, hard fight: 30 scrip, a fitting and a card".
    - The fixer's decision 5 puts "money" on every control.
    - The word comes from the content's chassis word (`yard/games/last-train/content/index.ts`, `money: "scrip"`),
      which is gameplay's.

Not the fixer's: the browser tab reads "Last Train · a7c251fd-dirty". The shell's `pageTitle`
(`yard/packages/shell/src/app/variant.ts`) appends the build's commit. I filed `T7-tab-commit` to the harness.

## Checked and holding

- **Every control** I touched has a tooltip that says what it does:
  - the bar, the plates, the chips, the flatcars and the lay chip;
  - undo, END TURN, the highball, the stops and the reward;
  - the settings and new-run buttons.
- **Controls by size.** No control is clipped or covered at rest at any size, live or in the facts. END TURN keeps its
  words. A part that cannot be used is absent, not dead: the highball is gone below 2 energy.
- **A pending pick** (a Cinder picked up) keeps the hand in view, rings the card and dashes the free flatcar
  (L100).
- **The chart** draws each stop's kind ahead, the hard way's pay on its sign, and the shut way dashed (LN22, B5.24). A
  day with one way on goes straight into its fight (LN379).
- **Money** is on the bar of every run page I saw, the intro included (LN294).
- **Resize** never blanked or jumped (B5.13). The stage letterboxes in plum at wide windows, which is the band round's
  matter.
- **The intro** is two pictured screens with a line or two each (B5.24-intro-pictured).
- **CowTrain and CowTrans** are on the title marks and in what people say ("That's CowTrans swinging the yard gate
  shut", the Cash Cow's "CowTrain scrip").

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Looked at the lane's built client of the fixer's tree, served from my scratch | `pnpm yard play --build`, which builds again in the lane while two other lookers use it | The build is newer than every changed source and matches the sibling's served copy file for file | Build again and replay the steps above |
| 2 | The drag's target mark is the client's to draw | An ask to the harness | The shell exports the drag store, and delve's client reads it | File the ask, and drop finding 3 from the fixer |
| 3 | Every finding is worst 2 or less | Raise finding 1 or 4 to 3 | A run goes on past each one | Raise it in the fix round |
| 4 | The title's lightning bolt is not a finding for the fixer | Report it again (verifier finding 9) | LN374: the pictures are Codex's, and the handoff asks for the new mark | Ask Codex for `logo.last_train` first |

## Late notes

Read at the start, at each append to my notes, and before this report: 58 rows, LN209 to LN395. LN395 was added
after launch. The result lists each row.

## Open

Each finding above is left for the fixer, worst first: 1 to 5 at worst 2, then 6 to 12 at worst 1.

## Left

- `T7-tab-commit` (harness): the commit in the browser tab.
- The title's mark is still the lightning bolt. It waits on Codex's repaint of `logo.last_train` (handoff words, LN374).
- The 22 pictures with no final, the dead cars among them, wait on Codex.
- I did not reach the shop, the water tower or the shed by play. I read them in the gfx shots at three sizes and in the
  facts at five.
