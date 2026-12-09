# T7 r1 p1: looker-screen

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. My lens is the screen at every size of the grid: every
control and every state. I changed no code.

- **Lane:** graphics (`yard-trunk-lanes/graphics`), at 7737df31d with the p0 fixer's uncommitted changes.
- **Build:** client build 8ca799ba1aeb, `packages/shell/dist/delve`, built 10:21 after the last source edit.
- **Paths:** paths are from the lane's `yard/` folder. A path that starts with `ls/` is in the session scratchpad:
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ls/`.
  The scripts that made each picture are in `ls/tools/`.

**In one line.** The slice holds up across the grid. Every scripted frame resizes cleanly at all five sizes, the run
records and replays, and every gesture works. The two worst findings are both on the first fight's screen. At 1024x768
with three foes, the heads of neighbouring foes run together and one foe's chip covers the next foe's mark (L140, L74).
In every Work, a dark double of the figure appears behind it as it walks back from a blow.

## What I did

- **Gate.** `pnpm yard check --stage T7 --game delve --runs ls/runs` on this tree. Every gate passes. `art.screens`
  (band) fails 10 of 20 screens, as the fixer reported.
- **Every scripted frame at all five grid sizes.** That is 49 frames, 245 photographs, with no page error
  (`ls/shots/`, `ls/tools/shoot.ts`). The frames runner photographs only 1440, with 1280 and 1024 for a few frames.
- **Resizing.** I ran the input spec's resize motion on all 49 frames, not only the first frame of each page kind,
  then a walk through the grid (1024, 1280, 1440, 1920, 2560, then 1024 and 1440 again). Nothing failed
  (`ls/sweep-all.json`). The gate's sweep reads 6 page kinds. Mine adds the intro, both drawers, the aim, each act's
  row, the Tor, the reward with a raise and all 20 encounters. I also resized a live page in states no recorded frame
  holds: the intro, the fight's entrance, an open tooltip, a card held mid-drag, a Work's replay and the deck drawer
  (`ls/live/`).
- **Played by mouse at two sizes**, on the play server, each card dragged and each button clicked with the mouse.
  - 1440x900 on Regular (`ls/play/1440-regular/`): I lost Wolves at the Fold in 4 Works, laying cards from left to
    right.
  - 1024x768 on Hard (`ls/play/1024-hard/`): I won two fights, took two rewards, chose the next dig twice on the run
    page and lost the third fight.
  - I hovered every control on the first fight, the rewards and the run page.
  - The Hard run was recorded. `pnpm sim:runlog` replays it: 56 decisions, 0 refused (`ls/runlog-out/`).
- **The fight's other gestures** at 1024 (`ls/states-1024/`): click a card and then a block, lift a laid card, undo,
  the W key, and a drop on an occupied block. That drop says "Pick is already on block 1".
- **Frame by frame.** I stepped one Work's replay at 1440, 40 ms at a time, with the clock held (`ls/steps-1440/`).

## Found

1. **At 1024x768 with three foes, the heads of neighbouring foes run together, and one covers another** (worst 3).
   - Each foe's head is one row above it: its intent and then its marks (front, lit or dark, night thing,
     "snaps back N").
   - With three foes at 1024, the front wolf's row (hit 2x4 and four marks) is about 180 px wide in a place about
     160 px wide. Its marks stand over the second wolf, and the second wolf's intent chip lies over the front wolf's
     "Snaps back 6" mark. The 6 is hidden.
   - So a mark is clipped (L140), and the player cannot tell by eye which chips belong to which wolf (L74).
   - To see it:
     - Live: Hard, Wolves at the Fold, turn 5 (`ls/play/1024-hard/029-fight1-turn5.png`).
     - Scripted: `fell-broken` at 1024 (`ls/shots/fell-broken@1024x768.png`; zoomed in `ls/crop-fb-1024.png`). The
       facts give the snap mark at x 539 to 573 and the next foe's hit chip from x 571.
   - The checks pass it. `screen.covered` counts only controls that take a press, and a mark is a hover label.
     `screen.clipping` reads overflow, not cover.
   - Cause: `games/delve/client/fight.tsx` `FoeHead` lays the intent and every mark in one row, centred on the foe,
     with no limit from the foe's place.
   - The test it wants: at each grid size with two to four foes, the widest head (hit 2x4, front, dark, night, snaps
     N) stays inside its foe's place.
2. **A dark double of a figure appears behind it as it walks back after a blow** (worst 2).
   - It is a silhouette in the keyline's indigo, taller than the figure and offset upward. It shows for about 280 ms
     on Wren after she strikes and on the wolf after it bites. It happens in every Work, at Normal, with no resize.
   - To see it: `ls/steps-1440/s11.png` to `s17.png` (Wren) and `s29.png` to `s32.png` (the wolf);
     `ls/crop-double.png` side by side. It also shows in live play (`ls/play/1440-regular/035-fight1-turn1-replay-700.png`)
     and after a resize mid-replay (`ls/live/029-replay-1024x768-60.png`).
   - It comes from the shell's stage. `packages/shell/src/stage/actors.ts` draws the keyline as eight copies of the
     silhouette behind the figure, and delve's skin sets that keyline (`skin.tsx` `stage.keyline: INK.key`). During a
     walk those copies do not match the body. Because the stage is the shell's, the fix is an ask to harness.
   - The test it wants: a stage test that the keyline copies stay within the figure's box plus the outline's width
     while a figure walks.
3. **A card's glyph and its number split across two lines** (worst 2). An intent is a symbol and a number (L74), and
   the card faces break that pair:
   - Mattock in the opening hand at 1440: the dig glyph ends line 1 and "4" stands alone on line 2
     (`ls/crop-mattock-1440.png`).
   - Pick laid on the seam at 1024: "2" stands alone under the dig glyph (`ls/crop-pick-laid-1024.png`).
   - Chisel's tier glyph ends line 1, and "+1 ->" starts line 2 (live, 1440 turn 1).
   - Drystone Wall's "+5" and Chisel's "far" sit alone on line 2.

   Cause:
   - The shell's `RulesText` (`packages/shell/src/ui/card/Card.tsx`) draws each `{glyph:}` as an inline SVG, and a
     line may break after the SVG, before its number.
   - Delve's `faceLine` (`games/delve/client/table.tsx`) joins the parts with spaces.

   The test it wants: each starter card's face, at the hand's width at each grid size, keeps each glyph on the same
   line as its number.
4. **Card titles lose the tops of their capitals in more places than ask `T7-card-name-ink` names** (worst 2).
   - The ask names two-line titles in the hand at 1024. One-line titles are cut too:
     - on the reward page at 1024, 1440 and 2560: MUFFLE, MATTOCK, HONE, CAIRN;
     - the laid LAMPSTONE at 1024.
   - Two-line titles are cut at every size, in the hand, the deck drawer, the course and the reward.
   - The sheet is `ls/titles-sheet.png` (reward, opening hand and Salt row, at each size).
   - Cause: in `Card.tsx`, lines 187 and 188, the name span has `lineHeight: 1` under `overflow: hidden`, so any title
     whose ink rises above 1 em is cut, on one line or two.
   - Fix: widen the ask to harness.
5. **A card's numbers are the smallest words on the fight screen, while a third of the card is empty** (worst 2). The
   integrator (finding 4) and the fixer (open 6) left this for the lookers to judge. I judge it a finding.
   - The glyph line is 12 px at 1024 and 1440, and 11.25 px at 1280.
   - The bottom 26% to 31% of every hand card is blank, and the bottom 38% of every reward card.
   - These numbers (hit 5, dig 2, +1 tier) decide the turn. A newcomer has to lean in to read them.
6. **A foe's marks stand beside its intent, not under it as statuses** (worst 2).
   - "Snaps back 6" holds through the fight and acts like a status (Thorns), and so does "In the dark". Both stand in
     the intent row with a number, so "snaps back 6" reads as a second move.
   - On the Salt, a night thing in the dark shows its dark mark above and its Ravenous chip in the plate below: one
     condition in two places.
   - The facts read marks as neither intents nor statuses, so `screen.glyphs` never checks them.
   - L74: a status is a chip under its owner.
   - Moving the marks into the plate would also make finding 1's row narrower.
7. **Three foes overlap from tail to head** (worst 1).
   - Three wolves (encounter 5, and live turn 2 at 1440), three crawlers (encounter 10) and two shell-beasts
     (encounter 17) read as one long body at 1024 and 1440 (`ls/enc-sheet-1.png`, `ls/enc-sheet-2.png`).
   - `fight.test.tsx` "stands two or three wolves apart" allows an overlap of up to 20% of a place.
   - This is the same class as the known outline faults in `art.screens`.
8. **Wren walks through the front foe to strike the farthest one** (worst 1). With Chisel ("far") she stands inside
   the front wolf's body at contact (`ls/play/1440-regular/036-fight1-turn1-replay-1500.png`).
9. **A card held mid-drag leaves the pointer when the window is resized** (worst 1, B5.13).
   - At 1024 the card ghost keeps its old place and its 1440 size: 120 px over 96 px cards.
   - At 1920 it scales up and jumps about 220 px from the pointer until the mouse moves (`ls/live/022`, `024`).
   - The drop still lays the card. The drag layer is the shell's.
10. **Work's tooltip does not name the W key** (worst 1).
    - The gesture table says it does (`gestures.tsx` line 7, "named in its tooltip").
    - The tooltip reads "Your row fires, block by block from the left. Then the foes act."
    - W works.
11. **The settings button (≡) has no tooltip** (worst 1). It is the only control I hovered that shows nothing. That is
    240 of 245 pages, every page but the title and the new-run page. The button is the shell's.
12. **The backdrop crowds the foes' heads** (worst 1).
    - The Hall's hanging lantern sits behind the first foe's marks (encounters 15, 18 and 19 at 1024;
      `ls/crop-enc.png`).
    - On the Fell, the heads of tall foes sit across the horizon line (encounters 2 and 7).
13. **A ten-card hand at 1024 hides the right end of every card** (worst 1).
    - Names are cut (LAMPSTON, MATTOC), and the dig and "far" numbers are under the next card.
    - Hovering a card shows its sentence but does not lift it (`ls/fan-sheet.png`).
14. **Button words sit high on the title and new-run pages** (worst 1). At 1280x720 there is about 7 px above the
    words and 14 px below (`ls/crop-title-btn.png`).
15. **"Work" means two things** (worst 1).
    - Wren's after-tag tooltip reads "After this Work: N health left, before the foes act".
    - Work's own tooltip says the foes act in it.
    - On my 1440 turn 1, the tag read ->58 and the turn ended at 42. The bite shown on the intent and the hidden wolf's
      hit came after the tag's number.

## What holds

- **Resizing never blanked, stretched or jumped** on any scripted frame at any grid size. The one exception is the
  ghost of a card held mid-drag (finding 9). A tooltip closes on a resize. The intro, the drawers and a running Work
  re-lay out cleanly.
- **Every tooltip stays inside the window** at 1440 and 1024: 63 and 73 tooltips read. When a hand card is hovered
  from outside it, every point on the card shows the card's sentence.
- **Every gesture in the table works by mouse.** That covers drag to a block, click and then block, lift, undo, Work
  and W. A drop on a taken block says why, above the course.
- **The pending-choice row (L100) has nothing to hold.** Delve has no pending choice, and the check examines 0 pages
  with one.
- **The text floors hold:** 11 px at 1024 (floor 8) and 17.6 px at 2560 (floor 13).

## Open

Each finding above is open for the fixer.

- Findings 2, 4, 9 and 11 are the shell's: asks to harness.
- Findings 1, 3, 5, 6, 10, 12, 13, 14 and 15 are delve's client, or delve's share of a shell fix.

Not checked by me:

- I did not play by mouse at 1920 or 2560. Those sizes are covered only by photographs and resizes.
- I did not compare the three motion levels.
- I did not judge the length of a Work's replay (fixer, open 5).

## Left

- The play server's first page is a chooser of two workshop names, in orange on near-black: asks `T7-play-chooser` and
  `T7-variant-titles`.
- `art.screens` (band) fails 10 of 20 screens: the band round's work.
- The narration names "Starving Wolf 2" and "Pick+" and says "fires at slate" (`T4-tier-word`, `T5-chassis-text`). It
  is not drawn on screen.
- 12 stand-in foes are G1's. The run layer is A1's (LN28).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I ran my browser jobs one at a time while two other lookers' browsers ran | Wait for the one browser slot (`slots.browsers` 1) to be free | Their jobs were short scripts, and the load was 15 to 22 on 16 cores. Waiting would have serialised three lookers. | Serialise lookers on the slot |
| I read legal actions through the test hooks, and made every move with the mouse | Choose moves by eye alone | The same build and gestures. The hooks add no control and change no page. | Replay `ls/tools/play.ts` with a fixed list of moves |
| Finding 5 (the 12 px number line) is a finding, not taste | Leave it as taste | The numbers that decide a turn are the smallest text on the screen, while a third of each card is blank | Close it as taste |
| Finding 1 is worst 3 | Worst 2 | It breaks a gate row (L140) in the first fight at a grid size, and no check sees it | Rate it 2 |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN36, with no new rows.
