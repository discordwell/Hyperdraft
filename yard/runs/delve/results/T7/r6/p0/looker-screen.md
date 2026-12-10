# T7 r6 p0: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 6. My lens is the screen at every size of the grid: every
control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`) at ef8e30b5a. This is round 5's checkpoint with the trunk merged in,
  which brings harness unit HH: the card text fill, the keyline in a walk, the nested tooltip, a drag across a resize,
  the pace with motion off, and parts that wait for their figure. The tree was clean before and after my work.
- **Build:** I copied the lane to a scratch folder and built it there, so no other looker's build moved under me.
- **Paths:** code paths are from the lane's `yard/` folder. A path that starts with `ls6/` is in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls6/`.
  The scripts that made each picture and number are in `ls6/tools/`.

**In one line.** Both loops are green and every screen gate passes on one build. Round 5's first two screen findings
are fixed. Its third still waits on the harness. Its fourth is smaller, but it now hides the foes' numbers when the turn
opens. I found three new defects. The worst is a tooltip that opens by itself over the act and boss openings.

## What I did

- **The loops and the gate**, on one build (`ls6/gfx.log`, `ls6/gfx-input.log`, `ls6/gate.log`):
  - `pnpm gfx --game delve`: green. 50 frames and 62 pictures, 0 failing. The client's own tests ran. Facts read 250
    pages, and 24 of 24 plants are shown.
  - `YARD_GFX_PORT=5461 pnpm gfx:input --game delve`: green. The resize sweep passes with 6 page kinds and 3 plants
    caught. All 20 specs pass, HH's new ones among them, and `play.spec` plays listed seed 11 from title to ending.
  - `pnpm yard check --stage T7 --game delve --runs ls6/runs`: every gate and both advisories pass on 250 pages.
    `art.screens` (band) is out on 14 of 20, and `words.cold-read-list` examined 0.
- **Every scripted frame at all five sizes:** 250 photographs with no page error (`ls6/shots/`, sheets
  `ls6/sheets/s00.png` to `s12.png`, `mid-a.png`, `mid-b.png`). I read each frame at 1024, 1280 and 2560, and the
  busiest at 1440 and 1920. A scan of the facts finds no text over other text (`ls6/tools/textlap.py`).
- **Played by mouse at two sizes** on the play server. Every card was dragged and every button was clicked with the
  mouse. The hooks only listed the legal actions and the sim's expert's choices (`ls6/tools/plan-seed.ts`,
  `playplan.ts`). In each Work I sampled every figure, plate and intent until 2.5 s after rest.
  - **1024x768, Regular, seed 1.** 222 actions over 14 fights, through the Great Tor, Act Two and Maren into the Noon
    Hall. I lost to the Heat-Hungry (`ls6/play/1024-seed1/`). Hovers on the first fight, the reward and the run page:
    86, 51 and 39 targets, every one with a tooltip inside the window.
  - **1920x1080, Hard, seed 39.** 151 actions over 10 fights, through the Ice Cave and the Tor into Act Two. I lost
    to the Sea Serpent (`ls6/play/1920-seed39-hard/`). Hovers on the first fight, the reward and the run page: 82, 29
    and 19 targets, every one with a tooltip inside the window.
  - **Recorded.** `pnpm sim:runlog ls6/runlogs` replays both runs: 373 decisions, 0 refused.
- **States no frame holds:**
  - a hover grid of 12 points over every plate of 6 frames at 1024, 1280 and 2560 (`ls6/plates/`);
  - Names on, on 11 frames at 5 sizes (`ls6/names/`);
  - Wren's recoil from seed 39's hardest blow at 1024, at Light and at Lively (`ls6/recoil/`, `ls6/recoil-lively/`);
  - one Work photographed every 50 to 70 ms at 1024 and 1440, at Light and at Lively, to look at a blow and a walk
    back again as LN39 (4) asks (`ls6/blow/`, `ls6/tools/blow.ts`);
  - each card's fitted words after the window is resized, against a fresh draw at the new size, on 4 frames over 4
    resizes (`ls6/fillresize/`, `ls6/tools/fillresize.ts`);
  - the composed screens made again from this tree, and the gate run on them (`ls6/screens.log`, `ls6/gate-2.log`);
  - a card held over a laid card, and a press on it, at 1024 and 2560 (`ls6/states/`);
  - the deck drawer scrolled to its end at all five sizes (`ls6/drawer/`);
  - the title and the new-run page with a run saved (`ls6/newrun/`, `ls6/saved/`).

## Found

1. **A tooltip opens by itself when a fight opens, over the act and boss openings** (worst 2; L74, LN34).
   - When you choose a fight on the run page, the fight page opens under the pointer. If the pointer now rests on
     anything with a tooltip, the tooltip opens though the pointer has not moved. It stays until the pointer moves.
   - It happened at 7 of 14 fight starts at 1024 (`ls6/crops/all-fight-starts-1024.png`) and at 2 of 10 at 1920
     (`ls6/crops/all-fight-starts-1920.png`: the Woken Bear, the Road-Crawlers). At 1024 these include:
     - Act Two's opening: "BLOCK 5" and its five sentences, over the foot of the opening card and both eels' plates
       (`ls6/play/1024-seed1/103-fight7-w22.png`);
     - Maren's opening: the same tooltip over her plate and half her figure (`148-fight12-w37.png`);
     - Act Three's opening: "BLOCK 5 / Drag a card here to lay it." over the front foes' plates
       (`166-fight13-w43.png`).
   - About 50 words then stand on the fight screen at rest, unasked. That alone is over the budget for words at rest
     that `screen.words-at-rest-fight` holds (its number is in `harness/targets.ts`). The gate does not see it, since
     its frames have no pointer.
   - It is older than this round. Round 5's 1024 run shows it too (`ls6/crops/fight-starts-r5-1024.png`: RISEN STONE,
     STARVING WOLF, BLOCK 3). At 1280 the run page's cells happen to lie over nothing with a tooltip.
   - **To see it:** at 1024x768, on the run page click a dig cell in the grid's fifth row (y about 540 to 630, where
     the fight's course will stand), and do not move the mouse.
   - **Cause:** the shell's `useTip` opens a tooltip on `onPointerEnter` (`packages/shell/src/ui/Tip.tsx:190`), and the
     browser sends pointerenter when the page changes under a pointer that has not moved. The fix is the shell's, so
     the fixer files an ask to the harness.
   - **The test it wants:** with the pointer left where a click on the run page put it, the fight page opens with no
     tooltip, and a tooltip opens once the pointer moves.
2. **When a Work ends, the foes that walked show no health and no intent for the first 0.15 to 0.22 s of the turn**
   (worst 1; round 5's finding 4, "nothing pops in").
   - HH made a figure's plate, intent and statuses wait for it at its new place and fade in when it stands there
     (`packages/shell/src/ui/presence.ts`). But the page still reports rest before the walk's last few pixels.
   - So at the moment the page reports rest, those foes have no plate and no intent, and their parts cannot be hovered.
     They fade in 145 to 217 ms later.
   - It happened in 14 of 51 Works at 1024 and 6 of 42 at 1920 (`ls6/tools/rest.py`). In round 5's two runs it
     happened in 0 of 93 Works.
   - In the Hall at 1024, all three foes stood bare at once (`ls6/play/1024-seed1/170-fight13-w45-rest.png`, and
     500 ms later `171-fight13-w45-rest+500.png`).
   - The walk after rest is smaller than in round 5: 1 to 14 px (round 5: 45 px). After its blow the last foe still
     walks back to its old place, then on to its new one (`work-005.json`: to x 810, then to x 650).
   - **Cause:** the shell's director reports rest before every walk is still. HH's waiting parts now make that gap show.
     The fix is the shell's (it follows ask `T7-presence-walk`).
   - **The test it wants:** after a Work in which a foe falls and the others close up, at the first moment the page
     reports rest, every standing foe's plate and intent are fully shown and no figure moves after.
3. **A laid card two blocks wide has the smallest words on the screen** (worst 1; L74).
   - HH's fill draws each card's words at the largest size that fits. On a two-block face, the picture window is
     twice as tall, so the words get a thin strip.
   - The laid Mattock on `hall-8-row` draws its numbers (2, 18, 6) at 10.84 px at 1440, beside 13.9 to 15.9 px on the
     one-block cards on the same course. At 2560 it is 17.34 px beside 25.46 px.
   - It is the smallest text of all 250 pages at 1280, 1440, 1920 and 2560 (`ls6/crops/hall8row-1440-course-r6.png`,
     `hall8row-1024-course.png`). It passes the size floor, but the card whose numbers decide the row is the hardest to
     read.
   - **Cause:** the shell's card sets its picture window to half the face's width (`packages/shell/src/ui/card/Card.tsx`
     lines 144, 202-203 and 249). The fix is the shell's: an ask to the harness.
   - **The test it wants:** on a course, a laid card two blocks wide draws its words no smaller than a one-block laid
     card with as many words.
4. **`art.screens` measured composed screens made before HH** (worst 1; L57).
   - The 20 composed screens in `art-runs/yard-delve/final/print/screens/` were made from round 5's tree. Their
     `screens.json` names build `5ca291243b21`, made at 2026-12-10T00:08Z, before the trunk with HH was merged.
   - Made again from this tree in my copy, every one of the 20 differs, in the card rows (5k to 27k px each). On them
     the band is out on 16 of 20, not 14. The two new ones are `fell-1280x720` (11.5% against 11.4%) and
     `hall-6-1920x1080` (10.6% against 10.5%) (`ls6/gate-2.log`).
   - So the gate's verdict at ef8e30b5a is about pictures that are not of the tree. LN39 (4) asked for the hand and a
     blow to be looked at again before the band is measured.
   - **Cause:** the check (`harness/checks/art/screens.check.ts`) reads the folder and never compares its build with
     the tree it gates.
   - **To fix:** the graphics lane runs `node games/delve/art/screens.ts` again. The check's blind spot is an ask to the
     harness.
   - **The test it wants:** `art.screens` refuses, or composes again, when `screens.json` names a build other than the
     one the gate reads.
5. **Round 5's finding 3 is still there: with Names on, the unread stamp prints no name** (worst 1). Every other symbol
   names itself (`ls6/names/fell-row@1024x768.png`). It waits on ask `T7-unread-name`.

## Round 5's screen findings on this build

| Round 5 finding | Now | Evidence |
|---|---|---|
| 1. The lower half of every foe's plate had no tooltip | Fixed | 0 of 12 points without a tooltip on every plate of 6 frames at 1024, 1280 and 2560 |
| 2. At 1024 Wren's hit pose left the window | Fixed | Seed 39's Work 134 at 1024, at Light and at Lively: her frame stays inside. In 93 Works played at 1024 and 1920 and in the blow photographs, no hero frame passes an edge |
| 3. The unread stamp has no name with Names on | Still there | Finding 5 |
| 4. The last foe's walk ends after rest | Smaller, with a new side | Finding 2 |

Round 5's routed items that HH answered hold in play: the nested tooltip (`T7-tip-nested`: 86 of 86 fight hovers at
1024 show their tooltip, against 78 of 82 in round 5) and the keyline in a walk (`T7-keyline-walk`: no dark double
in any of 312 photographs of blows and walks at 1024 and 1440).

## What holds

- **Every page draws at every size.** The 250 photographs, every state above and both runs show no page error.
- **The card text fill.** Words fill the face in the hand, the reward and the deck drawer at every size
  (`ls6/crops/hand-1440-r5-vs-r6.png`). After a resize each card matches a fresh draw at the new size, and none is cut.
- **The hand of eight and of ten at 1024** lays its cards side by side, 6 px from the piles on each side.
- **Resizing never blanked or jumped** on the gate's 6 page kinds. A card held across a resize keeps to the pointer
  (`drag.spec`).
- **Every control works by mouse:** a card dragged to a block, Work, Skip, a reward card, the forge's raise, the dig
  cells, the deck drawer, the settings drawer, CONTINUE, NEW RUN, START and the ending's button.
- **States no frame holds:** a held card over a laid card says "Swing Through is already on block 1" on hover and on
  press, inside the window, at 1024 and 2560. The deck drawer scrolls to its last card whole at every size. With a run
  saved, the title shows CONTINUE, and NEW RUN's page says "Starting a new run gives up the run you have saved."
- **Names on:** across 11 frames at 5 sizes, no name leaves the window, lies over another or runs past a plate.
- **Openings:** the Tor's, Act Two's, Maren's and Act Three's cards meet no intent and no plate at 1024. At 1920 the
  Tor's and Act Two's keep 133 px or more from the intents above and the plates below.
- **Alive.** Figures step in, strike, react and walk back at Light and Lively at 1024 and 1440. `start.spec` passes
  at each motion level.

## Open

I fix nothing, so everything I found is open, worst first.

1. A tooltip opens by itself when a fight opens (finding 1, worst 2). The fix is the shell's: an ask to the harness.
2. The foes that walked show no numbers for the first 0.15 to 0.22 s of the turn (finding 2, worst 1). The fix is the
   shell's: an ask to the harness.
3. A laid card two blocks wide has the smallest words on the screen (finding 3, worst 1). The fix is the shell's: an
   ask to the harness.
4. `art.screens` measured screens made before HH (finding 4, worst 1). The graphics lane composes them again. The
   check's blind spot is an ask to the harness.
5. With Names on, the unread stamp prints no name (finding 5, worst 1). It waits on `T7-unread-name`.

## Left

- **Routed to the harness**, as open asks: `T7-unread-name` (finding 5), `T7-knock-edge` (no knock past the edge in
  my samples), `T7-narrate-felled`, `T7-undo-start`, `T7-shield-digits`, `T7-fall-cut` and `T7-cold-read-seat`. I did
  not test the last five again.
- **Routed to other stages:**
  - `art.screens` (band) is out on 14 of 20 screens as committed, and 16 of 20 on this tree: the band round's work.
  - The cold read examined 0 (`T7-cold-read-seat`; the voice page is A4's, LN41).
  - The ending is one line (LN40, A1's).
  - Stowe's fight was not reached by play: no seed reaches him under the sim's expert.
- **LN39 (2):** delve's own `useGlide` (`games/delve/client/fight.tsx:306`) is still there. I saw no harm from it,
  since the parts it glides are now hidden while they move.
- **The run's first fight** opens its turn while Wren and the foes still walk in (`ls6/play/1024-seed1/004-fight1-w0.png`).
  Round 5's runs show the same. I do not count it as a defect, since nothing pops in.
- **Not checked by me:** the wording of lines and whether the turn is fun (the other lookers' lenses), and the resize
  sweep beyond the gate's 6 page kinds.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built, ran the loops and played on a copy of the lane in the scratchpad | Run them in the lane | A build empties the dist under any other looker's server | Lookers run the loops in the lane |
| I played at 1024x768 and 1920x1080 | Round 5's 1280x720, or 2560x1440 | 1024 is the narrowest and where the new layout is tightest. 1920 had never been played | Play at 1440 or 2560 |
| Both runs play the sim's expert's choices, each made by its mouse gesture | Play by hand | Only the expert's seed 1 reaches Act 3 | Play by hand |
| I recomposed the screens and ran the gate in my copy only | Leave the band unmeasured on this tree | LN39 (4); the committed screens predate HH | None: the lane's screens are untouched |
| Finding 1 is worst 2 | Worst 1 | It covers the act and boss openings with about 50 words, unasked, at half the fight starts at 1024 | Rate it 1 |
| I filed no ask | File them with `pnpm yard ask` | The brief gives me only my report and notes to write. The fixer files asks | Lookers file asks |
| I ran my browser jobs one at a time | Run them in parallel | `slots.browsers` is 1 | None |

## Late notes

I read LN1 to LN41 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- **Taken:**
  - LN4: the block world is on screen: the course of blocks, walls stacked in blocks, the dig grid.
  - LN7: every figure in the 250 photographs and both runs is one organic silhouette, and none is built from boxes.
    Names are the other lenses'.
  - LN9: the recomposed screens hold 0.0 to 0.1% red plus orange and 0.1 to 0.2% near-black, led by blue
    (`ls6/screens.log`).
  - LN12: the title page shows the title and the hook at every size.
  - LN25: the client keeps `marks` and `opening` (`games/delve/client/engine.tsx:262`, `:265`), and the 1024 run's
    log replays with 0 refused.
  - LN31: each card shows its width on its face; a hit that batters walls says so on the intent; cards are laid by
    gesture and then one Work; a refused lay says why on hover and on press; no first-game word showed.
  - LN33: the intro draws over a new run at every size, and `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: I read every page for words cut, covered or shown unasked. Finding 1 is words shown unasked. The wording
    itself is the other lookers' lens.
  - LN37: items 1 to 3 hold (565 figures in `screen.truth`, `words.block`, the shell's stamp; finding 5 follows from
    item 3), item 4 (the loop runs the client's tests) and item 5 (the hand of ten passes). Item 6 is replaced by
    LN39 (3).
  - LN39: (1) the client's tests are green in `pnpm gfx`, and the start spec passes with motion off; (2) `useGlide` is
    still there, with no harm seen (in Left); (3) the gate ran on records of this tree; (4) I looked at the hand and at
    blows at 1024 and 1440, then composed the screens again before measuring the band (finding 4).
- **Not mine:** every other row. Each is placed at another stage (T0 to T6, T8, A1 to A4, G3) or concerns the
  mechanic, the story, the run layer, the first game, the voice page (LN41) or how the run is built. LN5 is about the
  first game; delve's own figures are checked under the brief's "Alive".

## What was done, and what is open

Done: both loops and the gate on one build, every frame photographed at five sizes, two runs played by mouse at
1024x768 and 1920x1080, the states no frame holds checked at the grid's sizes, and the composed screens made again
from this tree. Open: findings 1 to 5 above.
