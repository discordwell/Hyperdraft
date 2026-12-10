# T7 r5 p0: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 5. My lens is the screen at every size of the grid: every
control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`) at 2e351b611. This is round 4's checkpoint with the trunk merged in.
  The merge changed no file of delve or of the shell. The tree was clean before and after my work.
- **Build:** I copied the lane to a scratch folder and built it there, so no other looker's build moved under me.
- **Paths:** code paths are from the lane's `yard/` folder. A path that starts with `ls5/` is in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls5/`.
  The scripts that made each picture and number are in `ls5/tools/`.

**In one line.** Both loops are green and every gate passes on one build. Round 4's first four screen findings are
fixed in play at every size, and its fifth is still there. I found three new small defects:

- The lower half of every foe's plate shows no tooltip.
- At 1024x768, Wren's hit reaction carries her pick and hand past the window's left edge.
- With Names on, the unread stamp is the one symbol on the fight screen with no name.

## What I did

- **The loops and the gate**, on one build (`ls5/gfx.log`, `ls5/gfx-input.log`, `ls5/gate.log`):
  - `pnpm gfx --game delve`:
    - 50 frames and 62 pictures, 0 failing.
    - Facts read 250 pages, and 24 of 24 plants are shown.
  - `YARD_GFX_PORT=5341 pnpm gfx:input --game delve`:
    - The resize sweep passes, with 6 page kinds and 3 plants caught.
    - All 14 specs pass. `play.spec` plays listed seed 11 from the title to the ending.
  - `pnpm yard check --stage T7 --game delve --runs ls5/runs`:
    - Every gate and both advisories pass on 250 pages.
    - `screen.truth` now holds 565 figures and 485 controls to the state.
    - `art.screens` (band) is out on 14 of 20.
    - `words.cold-read-list` examined 0.
- **Every scripted frame at all five sizes:** 250 photographs with no page error (`ls5/shots/`, sheets
  `ls5/sheets/s00.png` to `s12.png`). I read each frame at 1024, 1280 and 2560.
- **A scan of the facts** for this build (`ls5/tools/textlap.py`). No text lies over other text, and no intent lies over
  another intent or a plate. No plate lies over another plate, and no intent leaves the window. The facts cache also
  holds 17 older builds, which I left out.
- **Played by mouse at two sizes** on the play server. Every card was dragged and every button was clicked with the
  mouse. The hooks only listed the legal actions and the sim's expert's choices (`ls5/tools/plan-seed.ts`,
  `playplan.ts`). Of 100 seeds at each difficulty, only seeds 1, 45 and 85 on Regular reach Act 3 under the expert,
  and none reaches Stowe.
  - **1280x720, Regular, seed 1.** 222 actions over 14 fights, through the Great Tor, Act 2 and Maren into the Noon
    Hall. I lost to the Heat-Hungry (`ls5/play/1280-seed1/`).
  - **1024x768, Hard, seed 39.** 151 actions over 10 fights, through the Ice Cave and the Tor into Act 2. I lost to
    the Sea Serpent (`ls5/play/1024-seed39-hard/`).
  - **Sampling.** In each Work I sampled every figure, plate and intent until 2.5 s after rest: 93 Works in all
    (`work-*.json`, read by `ls5/tools/works.py`). At 1280x720 the probe's canvas-to-page scale is about 5% off, so I
    used only movement, not offsets, at that size.
  - **Hovers.** On the first fight, the reward and the run page I hovered every control and figure: 17 to 86 targets a
    page. Every tooltip stays inside the window.
  - **Recorded.** `pnpm sim:runlog ls5/runlogs` replays both runs: 373 decisions, 0 refused.
- **States no frame holds:**
  - the Tor's, Act 2's, Maren's and Act 3's openings at all five sizes, 20 in all (`ls5/opening/`,
    `ls5/tools/opencheck.py`);
  - the Act 2 opening while the window is resized to 1024, 2560, 1280 and 1920 (`ls5/opening-resize/`);
  - a card held over laid cards, and a press on one, at 1024, 1280 and 2560 (`ls5/states/`);
  - Names on, on 11 frames at 5 sizes (`ls5/names/`);
  - a hover grid of 12 points over every plate of 5 frames at 1024, 1280 and 2560 (`ls5/plates/`);
  - Wren's recoil from a hit at 1024, photographed every 50 ms (`ls5/recoil/`);
  - the title and new-run pages with a run saved, at 1024, 1280 and 2560 (`ls5/saved/`).
- **The resize sweep on 7 frames**, each dragged, flung, snapped, zoomed and walked through the grid's five sizes
  (`ls5/sweep.log`). The 7 are every layout round 4's fixer changed: the wall on the face, the hand of ten, the Tor
  with Guard, the Salt's row, the told wolf, the second example and a card held. All 7 are clean.

## Found

1. **The lower half of every foe's plate shows no tooltip** (worst 1; L74).
   - Over a foe's plate, wherever its status line has no chip, a hover shows nothing. Wren's plate shows her tooltip
     everywhere.
   - In the hover grid, 3 to 6 of 12 points on every foe plate show no tooltip: the rows at 60% and 85% of the
     plate's height. This holds on 5 frames at 1024, 1280 and 2560 (`ls5/plates/platehover-*.json`). Wren's plate
     shows its tooltip at 0 of 12 missing points.
   - In play at 1280, hovering the middle of each wolf's plate showed no tooltip (`ls5/play-1280-seed1.log`).
   - The facts list 350 of 360 foe plates with their label under another element. Builds since round 1's fixer moved
     the status line into the plate all show it.
   - **To see it:** run `node ls5/tools/platehover.ts <out> 1024 768 fight`, or hover the lower half of a wolf's plate
     anywhere a chip does not stand.
   - **Cause:** `FoeLine` (`games/delve/client/fight.tsx:163`, its div at `:174`) draws `<div data-marks-of>` over the plate's lower half
     at `--z-live`. It takes the pointer across its whole box, chips or not, so the plate under it never hears the
     hover.
   - **The test it wants:** on a fight with each kind of foe, a point of the status line where no chip stands meets
     the plate (`elementFromPoint` is inside `[data-plate-of]`), and a hover there shows the plate's tooltip.
2. **At 1024x768, Wren's hit reaction carries her pick and hand past the window's left edge** (worst 1; LN5,
   "react when hit").
   - Wren stands at x 133. Her hit pose's frame is 180 px wide, and a hit carries her up to 43 px left, to x 90. Its
     frame then starts at x -17.
   - The photographs show her pick and the hand that holds it cut off by the window's edge
     (`ls5/crop-recoil-zoom.png`, `ls5/recoil/edge-008.png`).
   - In the 1024 run it happened in 3 of 42 Works (works 9, 38 and 42), each a Work where she was hit. It did not
     happen at 1280, where she stands further in.
   - **To see it:** run `node ls5/tools/recoil.ts <served build> ls5/plan-39-hard.json 134 <out> 1024 768`. This
     plays the Road-Crawlers' Work.
   - **Cause:** in `fightLayout` (`games/delve/client/table.tsx:217`), `heroX = max(W * 0.13, EDGE +
     HERO_PLATE_W / 2)` sets x 133 at 1024 wide. That is less than half her hit pose's width plus the recoil the
     director gives her.
   - **The test it wants:** at each grid size, Wren's hit pose at its furthest recoil keeps its frame inside the
     window.
3. **With Names on, the unread stamp prints no name** (worst 1; L74). The setting promises "Writes each symbol's name
   under it."
   - Every chip and mark on the fight screen prints its name under it, but the "?" stamp of a hidden intent does not.
     On the Noon Hall's frames every foe's intent is that stamp, so the names are missing from every intent at once
     (`ls5/names/hall-row@1280x720.png`).
   - **Cause:** the shell's `UnreadStamp` (`packages/shell/src/ui/plate/IntentChips.tsx:46`) draws no label.
     LN37 (3) moved delve to that stamp. In round 4, delve drew its own chip for a hidden intent.
   - **The fix is the harness's:** the shell belongs to it. The fixer should file an ask.
   - **The test it wants:** with Names on, every `[data-chip-glyph]` on a fight page, `unread` among them, has a
     name under it.
4. **Round 4's finding 5 is still there: the last foe's walk to the centre ends after the page reports rest**
   (worst 1).
   - At 1280 (work 5), the last wolf walks 45 px, and its plate 17 px, in the 87 ms after idle.
   - In the other 92 Works sampled, no foe moved more than 8 px after rest.
   - The fixer left it open. Its shell side is ask `T7-presence-walk`.

## Round 4's screen findings on this build

| Round 4 finding | Now | Evidence |
|---|---|---|
| 1. The opening card hid the front foe's intent | Fixed | The 20 openings at five sizes, and 6 more live (4 at 1280, 2 at 1024), meet no intent and no plate. Each card has 72 to 193 px of room above and below. It stays clear while the window is resized. It covers the front foe's body for its 3.2 s, as the fixer chose (`ls5/play/1280-seed1/103-fight7-w22.png`). |
| 2. The ore chip covered a standing wall's forecast | Fixed | The new frame `fell-face-wall` draws the seam's chip at the face's foot at all five sizes (`ls5/crop-face-wall.png`). |
| 3. `screen.truth` compared no figure | Fixed | 565 figures |
| 4. A held card's hover over a laid card had no tooltip | Fixed | It reads "Swing Through is already on block 1" at 1024, 1280 and 2560 |
| 5. The last foe's walk ends after rest | Still there | Finding 4 |

Round 4's first-timer F3 also holds fixed in the samples. The last foe leaves the stage 470 to 520 ms before the cut
to the reward.

## What holds

- **Every page draws at every size.** The 250 photographs, every live state above and the 2 played runs show no page
  error.
- **Resizing never blanked or jumped** on the 7 frames I swept, on the gate's 6 page kinds, or with an opening
  standing.
- **Every control works by mouse:**
  - a card dragged to a block, or clicked and then a block;
  - a refusal, which now says why on hover too;
  - Work;
  - Skip, a reward card and the forge's raise;
  - the dig cells;
  - the deck drawer, which scrolls;
  - the settings drawer;
  - CONTINUE, NEW RUN, BACK and START;
  - the ending's button.
- **The hand of ten at 1024** lays its cards side by side, 6 px from each pile, and every card reads
  (`ls5/shots/hall-8@1024x768.png`).
- **The shell's Guard shield** fits its number up to 24 in play and up to 10 on the frames. The Tor's plate keeps its
  place when Guard comes.
- **Names on:** across 11 frames at 5 sizes, no name leaves the window, lies over another or runs past a plate.
- **Alive.** `start.spec` passes at each motion level. Figures step in, strike and react in every Work sampled. At
  rest every plate stood within 12 px of its figure's feet at 1024.

## Open

I fix nothing, so everything I found is open, worst first. All are worst 1.

1. The lower half of every foe's plate shows no tooltip (finding 1). The fix is in delve's client.
2. At 1024x768, Wren's hit reaction carries her past the window's edge (finding 2). The fix is in delve's client, or
   in the shell's recoil.
3. With Names on, the unread stamp prints no name (finding 3). The fix is the shell's, and it needs an ask to the
   harness.
4. The last foe's walk ends after rest (finding 4, round 4's 5). The fix is in delve's client, or in the shell
   (`T7-presence-walk`).

## Left

- **Routed to the harness**, as open asks:
  - `T7-tip-nested` is still on screen. At 1024, 4 of 82 hovers on the fight show no tooltip: Swing Through's
    glyphs, hovered after its Uncommon corner.
  - `T7-presence-walk`: finding 4.
  - These I did not test again: `T7-card-text-fill`, `T7-keyline-walk`, `T7-drag-resize`, `T7-off-pace`,
    `T7-undo-said`, `T7-shell-words`, `T7-intro-keys`, `T7-cover-wrapper`, `T7-narrate-felled`, `T7-undo-start`,
    `T7-shield-digits`, `T7-fall-cut` and `T7-cold-read-seat`.
- **Routed to other stages:**
  - `art.screens` (band) is out on 14 of 20 screens: the band round's work.
  - The cold read examined 0 (`T7-cold-read-seat`).
  - Stowe's fight was not reached by play. No seed of 100 at either difficulty reaches him under the sim's expert,
    which is A2's and A3's to judge. His opening is held only by the fixer's unit test and the frame
    `encounter-delve_fight_20`.
- **Not checked by me:**
  - the wording of lines, and whether the turn is fun: the other lookers' lenses;
  - the resize sweep on the other 43 frames, which round 3 found clean.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built, ran the loops and played on a copy of the lane in the scratchpad | Run them in the lane | A build empties the dist under any other looker's server | Lookers run the loops in the lane |
| I played at 1280x720 and 1024x768 | Round 4's 1440x900 and 1024x768 | 1280x720 is the shortest size and round 4 never played it. 1024x768 is the narrowest | Play at 1440 |
| Both runs play the sim's expert's choices, each made by its mouse gesture | Play by hand | Only the expert's seed 1 reaches Act 3 and its opening | Play by hand |
| I swept 7 of 50 frames | Sweep all 50 | The 7 hold every layout round 4's fixer changed. Round 3 swept all clean | Sweep all 50 |
| I filed no ask for finding 3 | File it with `pnpm yard ask` | The brief gives me only my report and notes to write. The fixer files asks | Lookers file asks |
| All four findings are worst 1 | Worst 2 for finding 1 | Every foe plate on every page, but only its empty half, and each chip has its own tooltip | Rate it 2 |
| I ran my browser jobs one at a time | Run them in parallel | `slots.browsers` is 1 | None |

## Late notes

I read LN1 to LN38 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- **Taken:**
  - LN4: the block world is on screen: the course of blocks, walls stacked in blocks, the dig grid.
  - LN7: every figure on the 250 photographs and in both runs is one organic silhouette, and no creature is built from
    boxes. Names are the other lenses'.
  - LN9: every page is led by the packet's blues, or the Salt's cyan and the Hall's white. None is orange on black.
  - LN12: the title page shows the title and the hook at every size.
  - LN31:
    - each card shows its width on its face;
    - a hit that batters walls says so on the intent;
    - cards are laid by gesture and then one Work;
    - a refused lay says why, on press and on hover;
    - no first-game word showed.
  - LN33: the intro draws over a new run at every size, and `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: I read every page for words that are cut, covered or unreadable. Finding 3 is a name missing. The wording
    itself is the other lookers' lens.
  - LN37:
    - items 1 to 3 are in: 565 figures, `words.block`, and the shell's stamp (finding 3 follows from item 3);
    - item 4: the loop runs the client's tests;
    - item 5: the hand of ten passes;
    - item 6: I ran `pnpm gfx` before the gate.
- **Not mine:** every other row. Each is placed at another stage, or concerns the mechanic, the story, the run layer,
  the first game, the reader hooks (LN25) or how the run is built. My lens does not read those.

## What was done, and what is open

Done: both loops and the gate on one build, every frame photographed at five sizes, two runs played by mouse at
1280x720 and 1024x768, and the states no frame holds checked at the grid's sizes. Open: findings 1 to 4 above, each
worst 1.
