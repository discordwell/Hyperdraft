# T7 r4 p0: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 4. My lens is the screen at every size of the grid: every
control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`) at 8052d0be5. This is round 3's checkpoint with the trunk's harness
  unit HG merged in. The tree was clean before and after my work.
- **Build:** I copied the lane to a scratch folder and built it there, so no other looker's build moved under me.
- **Paths:** code paths are from the lane's `yard/` folder. A path that starts with `ls4/` is in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls4/`.
  The scripts that made each picture and number are in `ls4/tools/`.

**In one line.** Both loops are green and every gate passes on one build, and round 3's five screen findings stay
fixed in play. Two new defects show on screen:

- A new act's opening card, or a boss's, stands over the front foe's intent for the fight's first 3.2 s.
- On the seam's face, the ore chip covers the forecast of a wall that stands there.

Also, `screen.truth` compares no figure, because LN37's client changes are not in the lane.

## What I did

- **The loops and the gate**, on one build (`ls4/gfx.log`, `ls4/gfx-input.log`, `ls4/gate.log`):
  - `pnpm gfx --game delve`:
    - 49 frames and 61 pictures, 0 failing.
    - Facts read 245 pages, and 24 of 24 plants are shown.
    - The client's own tests and both typechecks run in the loop now (LN37 item 4).
  - `YARD_GFX_PORT=5241 pnpm gfx:input --game delve`:
    - The resize sweep passes, with 6 page kinds and 3 plants caught.
    - All 14 specs pass. `play.spec` plays listed seed 11 from the title to the ending.
  - `pnpm yard check --stage T7 --game delve --runs ls4/runs`:
    - Every gate and both advisories pass on 245 pages.
    - `art.screens` (band) is out on 13 of 20, as in round 3.
    - `words.cold-read-list` examined 0: the cold read has not been run on this head.
    - The run's own verdict (`verdicts/T7.json`, every screen check "examined 0") came from stale facts: LN37 item 6.
    - `screen.truth` says "0 figures and 480 controls" (finding 3).
- **Every scripted frame at all five sizes:** 245 photographs with no page error (`ls4/shots/`).
- **Played by mouse at two sizes** on the play server. Its `/` now opens the game directly, with no chooser. Every card
  was dragged and every button was clicked with the mouse. The hooks only listed the legal actions and the sim's
  expert's choices (`ls4/tools/plan-seed.ts`, `playplan.ts`).
  - **1440x900, Regular, my own card order.** I lost the second fight, the Ice Cave's Thaw, in five Works
    (`ls4/play/1440-regular/`).
  - **1440x900, Regular, seed 9, the expert's choices.** 268 actions over 12 fights through the Great Tor into
    Act 2, lost to Maren (`ls4/play/1440-seed9/`).
  - **1024x768, Hard, seed 2, the expert's choices.** 140 actions over 10 fights through the Great Tor into Act 2,
    lost to the Sea Serpent (`ls4/play/1024-seed2-hard/`).
  - **Sampling.** In each Work of the two long runs I sampled every figure, plate and intent until 2.5 s after rest:
    118 Works in all (`work-*.json`, read by `ls4/tools/works.py` and `apart.py`).
  - **Hovers.** On the first fight, the reward and the run page I hovered every control and figure: 39 to 88 targets a
    page. Every tooltip stays inside the window.
  - **Recorded.** `pnpm sim:runlog ls4/runlogs` replays all three runs: 441 decisions, 0 refused.
- **States no frame holds:**
  - the openings at all five sizes (`ls4/opening/`);
  - a wall on the face at all five sizes (`ls4/reach/`);
  - a card held over laid cards, and a press on one, at 1024, 1280 and 2560 (`ls4/states/`);
  - Names on, on 11 frames at 5 sizes (`ls4/names/`);
  - the forge's raise on the run and reward pages at 1024, 1280 and 2560 (`ls4/forge/`);
  - the title and new-run pages with a run saved, at 1024, 1280 and 2560 (`ls4/saved/`).
- **The resize sweep on 13 frames.** Each frame was dragged, flung, snapped and zoomed, then walked through the grid's
  five sizes (`ls4/sweep.log`). All 13 are clean. They include every layout round 3's fixer changed: the told wolves,
  the plates, the laid cards, the forge, the hand of ten, and the deck drawer.

## Found

1. **The opening card hides the front foe's intent** (worst 2; L74, L140).
   - A new act's card ("ACT TWO / THE SALT") or a boss's card ("THE GREAT TOR") stands for its 3.2 s where the front
     foe's intent is drawn. This is at the start of the turn the player plans against it.
   - The share of the front foe's intent chip under the card:

     | Opening | 1024 | 1280 | 1440 | 1920 | 2560 |
     |---|---|---|---|---|---|
     | Act two, the Salt | 100% | 100% | 100% | 100% | 100% |
     | The Great Tor | 100% | 68% | about 21% | 22% | 21% |

   - Maren's short name clears her intent. Aldous Stowe's name is as long as the Tor's, so his card would do the same.
   - **To see it:** `ls4/crop-openings.png`, `ls4/play/1024-seed2-hard/083-fight6-w15.png` and `095-fight7-w19.png`,
     and `ls4/play/1440-seed9/115-fight7-w26.png`. To make it again, run
     `node ls4/tools/opening.ts <served build> ls4/plan-9-regular.json 96 <out> salt <w> <h>`, or use 80 for the Tor.
   - **Cause:** `OpeningCard` (`games/delve/client/fight.tsx:328`) stands at `stage.y + stage.h * 0.16`, centred in the
     window, in 40 px type that does not wrap. The front foe stands near the centre, and its intent sits at
     `ground - height - 10` (`fightLayout`, `table.tsx:174`), inside that band.
   - **The test it wants:** at each grid size, for an act's opening and for each boss's name (the longest is "Aldous
     Stowe"), the card's box meets no `[data-intent-of]` chip and no plate.
2. **On the seam's face, the ore chip lies over a standing wall's forecast** (worst 2; L74, L140).
   - When a Drystone Wall stands on the last block with ore left, the seam's chip covers the wall's after tag "→10".
     A player sees the wall's health but cannot read what the Work leaves it. This happens at 1280, 1440, 1920 and
     2560. At 1024 the after tag wraps to a second line and can be read.
   - In play at 1440 the expert left a wall on the Salt's face for about 40 Works
     (`ls4/play/1440-seed9/211-fight7-w58.png`).
   - **To see it:** `ls4/crop-face-wall-sizes.png` and `ls4/reach/face-wall@<size>.png`. The chip boxes are in
     `ls4/reach/face-wall.json`. At 1280 the seam's "6" stands at x 573 to 581, inside the after tag's "10" at x 569 to
     584. To make it again, run `node ls4/tools/reach.ts <served build> ls4/plan-9-regular.json 108 <out> face-wall`.
   - **Cause:** in `Block` (`games/delve/client/course.tsx:55`), two rows share one line at the top of the cell:
     - the built thing's chips, set left (`Built`, `left: 2, top: 2`);
     - the seam's chip, set right (`right: 2, top: face.y - 30`).

     A wall's health chip and its after tag are wider than the block less the seam's chip. No scripted frame holds a
     wall on the face, so no screen check reads this state.
   - **The test it wants:** a frame with a wall standing on the face, ore left and an after value. At each grid size,
     no chip of the built row may meet the seam's chip. The frame also lets the facts read this state.
3. **LN37's client changes are not in the lane, so `screen.truth` compares no figure** (worst 2; LN37).
   - The gate passes `screen.truth` on 245 pages with "0 figures and 480 controls".
     `games/delve/client/facts.tsx` states no `figures(o)` (LN37 item 1). The statuses and intents a player reads are
     held to the state by no check.
   - Delve still draws its own `GuardShield` (`fight.tsx:46`, `:527`, `:543`) in place of `words.block` and the
     shell's plate shield (item 2).
   - The hidden intent is delve's own chip with `unread: false` (`table.tsx:547`), not the shell's unread stamp
     (item 3).
   - **The test it wants:** `screen.truth`'s evidence names more than 0 figures compared, on every fight frame.
4. **While a card is held, hovering a laid card shows no tooltip** (worst 1; L74).
   - The refusal ("Swing Through is already on block 1") is said only when the laid card is pressed. A free block that
     refuses the held card says why on hover. This is the same at 1024, 1280 and 2560: in `ls4/states/log-*.json`,
     `heldHoverTip` is null.
   - **Cause:** the `data-held-over` layer (`course.tsx:428`) holds an `Aimed` `UiButton` with an aria-label and no
     tip. It lies over the laid card's own tooltip.
   - **The test it wants:** with a card held, hovering each laid card shows its refusal as a tooltip.
5. **The last foe's walk to the centre ends after the page reports rest** (worst 1; B5.13-resize, "nothing pops in").
   - At 1024 on Hard (seed 2, fight 9, Work 29), the one foe left walks 31 px and its plate 17 px in the 120 ms after
     the page reports idle (`ls4/play/1024-seed2-hard/work-029.json`).
   - At 1440 (seed 9) the foe left moves 7, 6 and 8 px after rest in Works 7, 68 and 79, each after foes fell. Round 3's 115 px slide after rest
     is gone. In every other sampled Work no foe moved more than 4 px after rest, and at rest every plate stood within
     14 px of its figure's feet.
   - **Cause:** when foes fall, the group `fightLayout` centres shrinks, so the foe left walks to a new place. The
     shell's idle comes at the replay's last beat, before that walk ends.
   - **The test it wants:** sample the stage for 500 ms after idle, and no foe's feet move more than 2 px.

## Round 3's screen findings on this build

All five stay fixed in play:

- **1, the arrival.**
  - Over 118 sampled Works at two sizes, no arrival popped in after rest.
  - Every plate stood with its figure at rest.
  - An arrival walks in from past the window's edge during the Work.
  - The one move left after rest is finding 5.
- **2, names.** With Names on, 0 names leave the window, lie over another or run past a plate (11 frames, 5 sizes).
- **3, the forge.**
  - A raise moves the run page's tile by 3 px at most, and the reward's by 0, at 1024, 1280 and 2560.
  - Earlier it moved 97 px.
- **4, card titles.** Two-line titles are set left on the reward and on the course.
- **5, the Hall's lantern.** The caged sun hangs clear of every intent on encounters 16 and 19 and the Hall frames, in
  the photographs at 1024, 1280 and 2560 (`ls4/grid-hall-enc-both.png`).

What HG brought is on screen:

- Mattock's "▣4" no longer stands alone on a line.
- The ≡ button has its tooltip.
- The title with a run saved shows CONTINUE, and CONTINUE reopens the fight.
- The new-run page says "Starting a new run gives up the run you have saved." at every size.

## What holds

- **Every page draws at every size.** The 245 photographs, every live state above and the 3 played runs show no page
  error.
- **Resizing never blanked or jumped** on the 13 frames swept, or on the gate's 6 page kinds.
- **Every control and every state works by mouse:**
  - a card dragged to a block, or clicked and then a block;
  - a refusal pressed;
  - Work;
  - Skip, a reward card and the forge's raise on both pages;
  - the dig cells;
  - the deck drawer;
  - the settings drawer;
  - CONTINUE, NEW RUN, BACK and START;
  - both endings' button.
- The piles are pictures with tooltips, not controls.
- **Alive.** `start.spec` and `play.spec` pass at each motion level. Figures step in, strike and react in every Work
  sampled.
- **Recorded.** Three runs played by mouse replay with no decision refused.

## Open

I fix nothing, so everything I found is open, worst first:

1. The opening card hides the front foe's intent (finding 1). The fix is in delve's client.
2. The ore chip covers a standing wall's forecast on the face (finding 2). The fix is in delve's client.
3. LN37 items 1 to 3 are not in the lane, so `screen.truth` compares no figure (finding 3). The fix is in delve's
   client.
4. While a card is held, a laid card has no hover words (finding 4). The fix is in delve's client.
5. The last foe's walk to the centre ends after rest (finding 5). The fix is in delve's client, or the shell's idle
   (`T7-presence-walk`).

## Left

- **Routed to the harness**, as open asks this look saw still on screen:
  - `T7-tip-nested`: 12 to 16 hovers a page over the glyphs of a card with a rarity corner show no tooltip.
  - `T7-card-text-fill`: the bottom of each card is blank.
  - Also `T7-drag-resize`, `T7-keyline-walk`, `T7-off-pace`, `T7-presence-walk`, `T7-undo-said`, `T7-shell-words`,
    `T7-intro-keys` and `T7-cover-wrapper`, which I did not time or test again.
- **Routed to other stages:**
  - `art.screens` (band) is out on 13 of 20 screens: the band round's work.
  - The cold read (`node harness/readers/stage.ts --game delve --question words`) has not been run on this head. The
    recipe leaves it for last.
  - The run page is still a plain grid (A1, LN28).
  - Gameplay, for the rules and first-timer lenses and A2 or A3:
    - Under the expert, the first Salt fight ran 43 Works, with the eel at 2 of 50 health for about 30 of them
      (`ls4/play/1440-seed9/`, shots 130 to 241).
    - The sim's expert loses every one of 20 seeds on Regular (`ls4/gfx-input.log`).
- **Not checked by me:**
  - whether the turn is fun, and how the lines are worded: the other lookers' lenses;
  - Act 3 and its openings, which no run of mine reached;
  - the resize sweep on the other 36 frames, which round 3 found clean.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built, ran the loops and played on a copy of the lane in the scratchpad | Run the loops in the lane | The other lookers' play servers were up at the same time, and a build empties the dist under any server that serves it | Lookers run the loops in the lane |
| The two long runs play the sim's expert's choices, each made by its mouse gesture | Play every card by hand | My own card order lost the second fight, so the Tor, Act 2 and the openings would never show | Play by hand |
| I swept 13 of 49 frames | Sweep all 49 | At about 90 s a frame, all 49 take 75 minutes. Round 3 swept all 49 clean, and the 13 hold every layout round 3 changed | Sweep all 49 |
| Finding 1 is worst 2 | Worst 3 | The intent is hidden only for 3.2 s, and only at an act's or a boss's first turn | Rate it 3 |
| I filed no asks | File one for finding 5's shell side | Every finding can be fixed in delve's client. Finding 5 can be, by keeping the foe left in its place | File `pnpm yard ask` to harness |
| I ran my browser jobs one at a time beside the other lookers' jobs | Wait for the one browser slot (`slots.browsers`) | Nothing holds that slot, and waiting would put the three lookers in a queue | Serialise lookers on the slot |

## Late notes

I read LN1 to LN38 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- **Taken:**
  - LN9: every page I photographed is led by the packet's blues. The play server's orange first page is gone.
  - LN31: each card shows its width on its face. A hit that batters walls says so on the intent. Several cards are
    laid by gesture and then one Work. A refused lay says why, but only on press over a laid card (finding 4). No
    first-game word showed on any page.
  - LN33: the intro draws over a new run at every size. `screen.text-size` and `screen.hand-veiled` pass.
  - LN34: I read every page for words that are cut, covered or unreadable (findings 1 and 2). The wording itself is
    the other lookers' lens.
  - LN37, item by item:
    - 1 to 3 are not in the lane: finding 3.
    - 4: the loop runs the client's tests and typecheck, and `gfx:input` plays listed seeds.
    - 5: `hall-8` at 1024 passes `screen.hand-veiled`.
    - 6: I ran `pnpm gfx` before the gate, which then examined 245 pages.
- **Not mine:** every other row. Each is placed at another stage, or it concerns the mechanic, the story, the style,
  the run layer, the first game or how the run is built, which my lens does not read.
