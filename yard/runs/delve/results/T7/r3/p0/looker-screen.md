# T7 r3 p0: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 3. My lens is the screen at every size of the grid: every
control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`) at bee566043 (round 2's checkpoint), with a clean tree before and
  after my work.
- **Build:** I copied the lane to a scratch folder and built it there, so no other looker's build moved under me. The
  build is the lane's source at bee566043.
- **Paths:** code paths are from the lane's `yard/` folder. A path that starts with `ls3/` is in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls3/`.
  The scripts that made each picture and number are in `ls3/tools/`.

**In one line.** Every gate passes on this build. Two new defects show in play. First, a foe the noise calls in never
walks in: it pops in after the Work, the standing foes' plates jump, and the figures slide after them. Second, with
Names on, the foes' marks spill under their plates in ink that cannot be read. Both loops are red only on open harness
asks.

## What I did

- **The loops and the gate**, on one build (`ls3/gfx.log`, `ls3/gfx-input.log`, `ls3/gate.log`):
  - `pnpm gfx --game delve` drew 49 frames with none failing and read facts at five sizes (245 pages). It is red only
    on 10 plants that need a pending choice (`T7-plants-no-choice`).
  - `YARD_GFX_PORT=5131 pnpm gfx:input --game delve`: the resize sweep passes, and 10 of 11 specs pass. `play.spec`
    fails at the OFF step (`T7-play-off-still`).
  - `pnpm yard check --stage T7 --game delve --runs ls3/runs`: every gate and both advisories pass on 245 pages.
    `art.screens` (band) is out (14.3% edges at 1024 wide, and 10 more), as in round 2.
- **Every scripted frame at all five sizes:** 245 photographs with no page error (`ls3/shots/`).
- **Played by mouse at two sizes** on the play server. The hooks only listed the legal actions. Every card was dragged
  and every button was clicked with the mouse.
  - 1440x900 on Regular. The first try lost the first fight in 7 Works (`ls3/play/1440-regular/`). The second won three
    fights, took three rewards and chose three digs (`ls3/play/1440-regular-2/`).
  - 1024x768 on Hard: won three fights, took three rewards and chose three digs (`ls3/play/1024-hard/`).
  - On the first fight, each reward and each run page, I hovered every control and figure: 80 to 330 hovers a run.
    Every tooltip stays inside the window.
  - All three runs were recorded. `pnpm sim:runlog ls3/runlogs` replays them: 3 runs, 114 decisions, 0 refused.
- **The resize sweep and a grid walk on all 49 frames,** not only the gate's 6 page kinds (`ls3/sweep.log`,
  `ls3/sweep2.log`). All 49 are clean.
- **Live states resized:** the intro, the fight's entrance, an open tooltip, a card held mid-drag, a Work's replay and
  the deck drawer (`ls3/live/`).
- **Motion:** one Work at OFF, LIGHT and LIVELY (`ls3/motion/`), and the idle breath at each level (`ls3/tools/idle.ts`).
- **States no frame holds:**
  - an arrival coming in (`ls3/arrival/`);
  - Names on, on 8 frames at 5 sizes (`ls3/names/`);
  - the deck drawer scrolled to its end at 5 sizes (`ls3/drawer/`);
  - each card of a ten-card hand hovered at 1024 (`ls3/hover/`);
  - tooltips at 5 sizes (`ls3/tips/`);
  - a forge raise by mouse on the run page and the reward page at 1024, 1280 and 2560 (`ls3/forge/`).

## Found

1. **A foe the noise calls in never walks in. It pops in after the Work, and the foes already standing jump** (worst 3).
   This breaks the stage's "nothing pops in". It happens on the first fight the owner plays, each time the noise brings
   something in.
   - **To see it:** run `node ls3/tools/arrival.ts ls3/arrival fell-told 1440 900 3` from the lane's `yard/`. It plays
     Work twice on `fell-told` and samples `__yard.stage()` every 50 ms. The log is `ls3/arrival/fell-told-1440.json`.
   - **What it shows at 1440:**
     - During the replay the arriving wolf is never on stage.
     - The page goes to rest at 3363 ms. The new wolf then appears at its place with full alpha.
     - At the same moment, the two standing wolves' plates and intents jump to new places. Their figures slide after
       them for about 0.4 s, from x 815 to 696 and from 1055 to 935. For that time each plate stands about 115 px from
       its figure (`ls3/crop-arrival-1440.png`, top at rest, bottom 400 ms later).
     - The told figure at the rim fades out for 0.6 s and drifts past the window's right edge (right edge 1424 to 1453).
   - At 1024 it is the same: the wolves slide from 570 to 490 and the told figure drifts to 1029. All of this happens
     while the page takes input.
   - It also happened in play (`ls3/play/1440-regular/046-fight1-turn3.png`): a pale fifth wolf stands half outside
     the window, with no chip over it.
   - **Cause:**
     - During the replay the page lays the fight out from the observation before the Work (`m.shown`), so the arrival
       is no foe of the page. Its `arrive` beat (`beats.tsx`) finds no figure to move.
     - At rest the new observation adds a foe. `fightLayout` (`table.tsx:203`, `:209`) centres every foe on the new
       count, because `packOf` (`:303`) counts the case's waves but no arrival the noise tells.
     - So the comment on `layoutOfModel` ("a foe that walks in never moves one already standing") does not hold for
       arrivals.
   - **The test it wants:** a time-running spec on `fell-told` at 1440 and 1024 that works twice and checks every
     frame:
     - the arrival is on stage, walking in from the rim, before the page reports rest;
     - no standing foe's feet move after rest;
     - each plate's centre stays within a few px of its figure's feet;
     - the told figure is never drawn past the window's edge.
2. **With Names on, the foes' marks spill under their plates, in ink that cannot be read** (worst 2; L140 and L74).
   - **To see it:** run `node ls3/tools/names.ts ls3/names fight,fell-broken,tor-stood,salt-row`. It sets Names ON by
     mouse in the settings drawer. The per-frame list is in `ls3/names/names.json`, and `ls3/crop-names.png` shows
     three examples.
   - **What it shows:**
     - At every size, "Snaps back 6" or "Night thing" wraps to a line below the plate. On the first fight at 1024, two
       names fall under each plate.
     - The spilled names are in the plate's ink on the dark band. I measured 1.08:1 at 1440, against a floor of 2.5.
     - On the Salt at 1024, they run into the course's seam chip ("In the dark" over "Seam"). The foes' after tags
       (→29, →45) hang under the plates.
   - **Cause:** `FoeLine` (`fight.tsx:148`) scales the line by `lineScale`, which counts each mark's glyph and number
     (`markItem`, `table.tsx:555`) but not the name printed under it. The line wraps past its 34 px.
   - No frame holds Names on, so no screen check reads this state.
   - **The test it wants:** with Names on, at each grid size with 2 and 3 foes, every `[data-label-of]` lies inside its
     plate's status line. Also add a scripted frame with Names on, so the facts read it.
3. **A raise at the forge moves the whole run page** (worst 1).
   - On the run page at 1024, the dig grid moves 97 px to the right after a raise. The forge tile under the pointer
     moves from (612, 309) to (709, 387) (`ls3/forge-run-jump-1024.png`, `ls3/forge/forge.json`). The cells the player
     presses next move under them.
   - **Cause:** `Forge` takes `cols = min(tiles, 2)` (`views.tsx:156`). Once ore runs short, only the raised tile is
     left, the forge narrows to one column, and the row centres again.
   - **The test it wants:** at each grid size, the dig grid's box is the same before and after a raise.
4. **A two-line card title is centred inside a button and left-aligned elsewhere** (worst 1).
   - Centred: an offered card on the reward ("RAISE THE FOLD", "READ THE GRAIN") and a laid card on the course
     ("DRIVE HOME", "DRYSTONE WALL").
   - Left-aligned: the same title in the hand and in the deck drawer. A one-line title sits left everywhere
     (`ls3/play/1024-hard/061-reward.png`, `ls3/shots/salt-row@1920x1080.png`).
   - **Cause:** both wrap the shell's `Card` in an `ActionButton` (`views.tsx` `OfferedCard`, `course.tsx:192`). A
     button centres its text, and the card's name span sets no alignment.
5. **The Hall's lantern stands behind the first foe's intent** (worst 1; round 2's finding 11, still open). On
   encounters 16 and 19 at 1024, the first foe's "?" chip sits on the lantern's ring (`ls3/crop-enc19-1024.png`).

## Round 2's findings on this build

Fixed on screen:

- **2:** ten cards at 1024 are drawn at 88%, and no name or number lies under the next card
  (`ls3/crop-hall8-hand-1024.png`). A hovered card stands whole, and its tooltip stays in the window (`ls3/hover/`).
- **4:** the plates fit with three foes at 1024 (`ls3/crop-enc18-1024.png`).
- **5:** the words' spaces are whole ("light. You") (`ls3/crop-intro-1024.png`).
- **6:** a dragged card outlines the blocks that take it (`ls3/play/1024-hard/097-fight2-turn1-drag.png`).
- **8:** `reward-raised` holds the raised tile.
- **9:** Pick, Mattock and Chisel each wear their own glyph on the course.
- **10:** the Tor's Guard of 10 sits inside its shield, and the Salt's after tag sits inside its plate.

Still on screen, each waiting on an open ask to harness:

- **3, `T7-tip-nested`:** the card's tooltip is lost after its rarity corner. At 1440 and 1024, the four or five glyphs
  hovered after "Uncommon" show no tooltip. The reward's cards do the same.
- **7, `T7-off-pace`:** a Work of three cards holds the page 5.1 s at OFF, against 6.1 s at LIGHT and LIVELY.
- **`T7-glyph-break`:** Mattock's "4" stands alone on line 2 at 1440, and Drive Home's "5 +5←" does the same at 1024.
- **`T7-card-text-fill`:** the bottom third of each card is blank.
- **`T7-drag-resize`:** after a resize to 1024, a held card's ghost keeps its 120 px size and old place.
- **`T7-settings-tip`:** the ≡ button has no tooltip.

## What holds

- **Every page draws at every size.** I took 245 photographs with no page error, and the gate's screen checks pass on
  all 245.
- **Resizing never blanked or jumped** on any of the 49 frames, in the sweep or in the walk through the grid. The live
  states did not either, apart from the drag ghost (`T7-drag-resize`).
- **Every control and every state works by mouse:**
  - drag to a block, click a card and then a block, Work;
  - the forge's raise on the run page and on the reward;
  - Skip, the dig cells, the deck drawer (it scrolls to its last card at every size), and the settings drawer.
- **Tooltips scale with the page:** their smallest words are 13 px at 1280, 13.9 at 1024 and 1440, 16.7 at 1920 and
  22.3 at 2560.
- **Alive:**
  - The idle breath moves 4 px at LIGHT, 5 px at LIVELY and nothing at OFF.
  - `start.spec` passes at 1440 and 1024 at each level.
  - The exception is the arrival (finding 1).
- **Recorded:** three runs played by mouse replay with no decision refused.

## Open

I fix nothing, so everything I found is open, worst first:

1. An arrival pops in, and the standing foes jump and slide after rest (finding 1). The fix is in delve's client.
2. With Names on, the marks spill under the plates (finding 2). The fix is in delve's client.
3. The run page moves after a raise (finding 3). The fix is in delve's client.
4. Two-line titles centre in buttons (finding 4), and the Hall's lantern stands behind an intent (finding 5). Both are
   in delve's client.

Both loops are red on this build only on open asks to harness: `pnpm gfx` on `T7-plants-no-choice`, and `gfx:input` on
`T7-play-off-still`. The recipe ends with both loops green on one build.

## Left

- **Routed to the harness**, as open asks this look saw still on screen:
  - `T7-tip-nested`, `T7-off-pace`, `T7-glyph-break`, `T7-card-text-fill`, `T7-drag-resize`, `T7-settings-tip`;
  - the loops' `T7-plants-no-choice` and `T7-play-off-still`;
  - `T7-cover-wrapper`. The gate passes because delve's hand no longer overlaps, but the measure's fault remains.
- **Routed to other stages:**
  - `art.screens` (band) is out on 11 of 20 screens: the band round's work.
  - The play server's first page is still a chooser in orange on near-black (`T7-play-chooser`, `T7-variant-titles`).
  - The run page is a plain grid on flat blue, not the carved cross-section LN16 asks for. That is the run layer, A1's
    (LN28).
- **Not checked by me:** whether the turn is fun, and the wording of lines (the other lookers' lenses). Also the dark
  double behind Wren (`T7-keyline-walk`), which I did not time again.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built and ran the loops on a copy of the lane in the scratchpad, not in the lane | Run `pnpm gfx` in the lane, as round 2 did | Other agents held ports 4951, 4977 and 4981 and ran a facts pass at the same time. A build empties the dist under any server that serves it | Lookers run the loops in the lane |
| Finding 1 is worst 3 | Worst 2 | It breaks the stage's "nothing pops in" on the first fight, at every arrival | Rate it 2 |
| I filed no asks | File them now | All five findings are in delve's client, the graphics lane's own paths, so they need no ask | Lookers file asks |
| I played with a scripted mouse policy (the hooks list the legal actions; every gesture is a real mouse drag or click) | Play by hand | The first Regular run lost on a weak card order, so I changed the order and ran it again | Play by hand |
| I ran my browser jobs one at a time beside the other lookers' jobs | Wait for the one browser slot (`slots.browsers`) | Nothing holds that slot, and waiting would put the three lookers in a queue | Serialise lookers on the slot |

## Late notes

I read LN1 to LN36 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.

- Taken:
  - LN9: the game's pages are led by blue. The play server's first page is orange on near-black (Left).
  - LN31: on screen, each card shows its width as block glyphs at every size. Several cards are laid by drag, then one
    Work. No first-game word shows on any page I photographed.
  - LN33: the intro draws over a new run at every size and resizes cleanly. `screen.text-size` and
    `screen.hand-veiled` pass.
  - LN34: I read every page for words cut, covered or unreadable (finding 2). The wording itself is the other lookers'
    lens.
- Not mine: every other row. Each is placed at another stage, or concerns the mechanic, the story, the run layer, the
  first game or how the run is built, which my lens does not read.
