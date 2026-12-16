# T7 r2 p0: looker-screen

Stage T7 (the slice) of `last-train` (*Last Train*), round 2. Lens: the screen at every size of the grid, every
control and every state shown. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`). I changed no
code.

**In one line.** Most of round 1's screen fixes hold, and the slice plays from the title to both endings with no
console error and no clipped control. The worst new defect: at 1024 by 768, with foes alongside, a press or a drop on
the drawn flatcar plays the card at the foe instead of laying it.

## What I looked at

- **The build.** The lane's `pnpm yard play --build` copy at `0ffc3a44`, a clean tree with round 1's work committed.
  I copied it to my scratch, served it there, and closed the server after. The gfx loop's facts for client build
  `88d00ceaa8e3` have the same client source: 94 frames at 5 sizes.
- **Three runs, played by mouse** in the browser slot:
  - Run 1, Regular, at 1440 by 900, then 1024 by 768 from the Heelers on. It covered the title, settings, new run,
    the three intro screens, the Yard Gate, the Heelers, the chart, the Cash Cow's shop (a buy), and the Brand
    Inspector. I lost, so it also covered the losing ending.
  - Run 2, Hard, at 1024 by 768, with Names on and motion Lively. It covered the intro to its last CONTINUE, the Yard
    Gate, the Heelers, the water tower drawn over the next fight, and the Brand Inspector (lost).
  - Run 3, Regular, at 1280 by 720, with Names on. It covered SKIP on the intro, the Yard Gate, a chart with two ways,
    the Heelers, the engine shed, the Rustlers, the deck drawer, the water tower and the Hangman Express. In the boss
    fight the hook took a car, and I felled the Hook Car.
- **Gestures used:**
  - drag onto a foe, onto a flatcar and onto open ground;
  - press a card, then press its target;
  - lay and lift, undo, HIGHBALL, END TURN;
  - a Cinder laid as a dead car.
  - Beats shot in bursts.
- **Every page at all five grid sizes:** the title, the intro, the chart, the shop, the fight and the losing ending.
  Each was audited for controls off the window or cut, covered middles, missing tooltips and page scroll. I also
  hovered tooltips at the window's edges.
- **Resize sweep** in a fight, over 11 sizes from 960 by 640 to 2560 by 1440: no blank, no pop, no page scroll.
- **Facts sweep** over every recorded frame at every size:
  - No control is clipped.
  - The least text is 10.15 px, at 1280 by 720.
  - Covered controls appear only where findings 1 and 4 say, plus the modal pages (intro, rest, drawers) over the
    fight, which is expected.

## Findings

Worst first. Only finding 1 makes a press do the wrong thing, and Undo takes it back.

1. **At 1024 by 768 and 1280 by 720, a press or a drop on the drawn flatcar plays the card at a foe alongside**
   (worst 3; LN214, L100, B5.4).
   - **Seen in run 1:**
     - The Heelers, at 1024 by 768. With Steam Hammer picked, I pressed flatcar 1's deck at (460, 285). The card
       played on Heeler 1 (18 to 14) and was not laid.
     - I dragged Headbutt onto the same spot. Heeler 1 was ringed and took the card (18 to 12), while the flatcar's
       own tooltip was open, saying "Drag a card from your hand onto it".
   - **Where it shows:** the facts frame `fight-aim`.
     - At 1024 by 768, each flatcar's lay press spans y 182 to 308. The Heelers' aim presses start at y 280, and the
       flatcar is drawn in that band. At y 282 and below, the lay press is under the aim press.
     - At 1280 by 720, the lay press runs to y 289 and the aim press starts at y 262.
     - At 1440 by 900 and wider, the two are clear.
   - **Cause:** `yard/games/last-train/client/table.tsx` `foeDrop` stops a foe alongside's drop at "each flatcar's
     middle". That is the middle of the flatcar's drop box, which runs from the train's top to the rail, so the middle
     is empty sky. The flatcar is drawn at the bottom of that box, inside the foe's band. `AimAt` is also drawn after
     `LayHere` (`client/fight.tsx`), so the foe takes the press.
   - **The Hangman fight:** at 1280 by 720 the Hook Car's crane stands over flatcar 3's rear and the caboose's wheels,
     the same class of overlap.
   - **To see it:** a run at 1024 by 768 that meets the Heelers. Pick a card that plays at a foe, then press a flatcar's
     deck.
2. **A dead car's crate and its chip stand in one place** (worst 2; LN222).
   - **Seen in run 1:** at 1440 by 900, on turn 5 of the Yard Gate, with a Cinder coupled on flatcar 3. The chip,
     with its face and its number 3, sits inside the crate, so two copies of the Cinder's picture are stacked a few
     pixels apart.
   - **Cause:**
     - `CarLoad` (`client/fight.tsx`) stands the crate from 35% down the car's box upward, past the box's top.
     - The chip stands just over the box's top (`client/layout.tsx`, the cars' chips).
     - A bare flatcar's box is 42 px tall, so the crate rises into the chip's place.
   - **Reach:** any card whose car has no final, among them the Cinder and the Ear Tag.
   - **To see it:** highball in the first fight, then lay a Cinder.
3. **Every foe alongside wears its intent on its face or chest, at every size** (worst 2; L74, L57-figure-size).
   - **Cause:** `client/layout.tsx` takes the larger of two lines for the bottom of a foe alongside's intent: "over its
     head" (`feet.y - h - INTENT.gap`) and "under the rail" (`rail + INTENT.rail + INTENT.h`). At one foe height, the
     line under the rail is always the lower one. At 1440 by 900 the foe's head is at y 380 and its chips at y 375 to
     409.
   - **Seen live:**
     - The Brand Inspector at 1024 by 768 and 1440 by 900: chips across his mouth and scarf.
     - The Rustler at 1280 by 720: on his hat brim and face.
     - The Hangman Express: on its cab.
     - The Heelers: on their backs. At 1024 by 768, Heeler 2's chips stand over Heeler 1's rump.
   - **With Names on,** the names are drawn on the figure too. "Boards Strength" sits over the Inspector's face, and
     Heeler 1's "Strength" over Heeler 2's head. Both are hard to read.
   - Round 1's looker-screen 7 (the Devil's chips on his chest) is one case of this.
4. **With Names on, "DISCARD PILE" runs under the first hand card at 1024 by 768** (worst 1; L140, B5.4).
   - **Seen:** run 2, every turn. It reads "DISCARD PIL".
   - **Cause:** the counters' column is `HAND_X` = 150 px wide (`client/layout.tsx`). The name under the discard count
     ends near x 158, and at 1024 the hand's five slots fill the row from x 150.
   - At 1280 by 720 and wider, the hand starts further right.
5. **Hand cards that cannot be played look like cards that can** (worst 1; L74).
   - **Seen:** run 1, the Yard Gate, turn 2, at 0 energy. The only change is that the cost disc's ring turns dashed.
     The frame, the picture and the text keep full strength. Only the tooltip says "It can't be played or laid now."
   - **Where it is drawn:** the shell's `Card` (`yard/packages/shell/src/ui/card/style.ts`,
     `.card-cost[data-playable="false"]`). The client's skin can draw its own cost mark through `slots.cost`.
6. **The shop's removal row shrinks every face to 120 by 176 at 1024 by 768 once the deck holds five kinds**
   (worst 1; B5.29-renders).
   - **Seen:** run 1, after buying Bellows.
   - Steam Hammer's and Salvage Crew's names break onto two lines, and their pictures shrink to strips.
   - The row's layout is `client/pages.tsx` `deckRows`.

Seen again from round 1's list. These are already in this round's work, and here is how each stands at this build:

7. **Two Heelers overlap at 1024 by 768 and 1280 by 720** (worst 2). Their heads and backs stand over the flatcars'
   wheels, and at 1280 the second Heeler's tail runs to the app's edge. Seen in runs 1, 2 and 3.
8. **A felled foe moves the rest in one step** (worst 1).
   - When Heeler 1 fell, Heeler 2's plate jumped from x 761 to 719, and Daisy's plate jumped 45 px right, between two
     frames (1024 by 768).
   - When the Hook Car fell, the Hangman's plate jumped from x 736 to 884 (1280 by 720).
9. **One fight is drawn twice: as today's way and on the day it must be fought** (worst 1). The Rustlers are drawn on
   day 4 as a way and on day 5's stop (run 1, 1024 by 768).
10. **The hooked car's mark keeps its line after the Hook Car falls** (worst 1). It still says "Brace rides with the
    hook until it falls" (run 3, 1280 by 720).

Not the fixer's, and unchanged: the intro's picture still starts under the run bar (`T7-intro-bar-room`). The title's
mark is still the lightning bolt (Codex). The train and the ground stand still (`T6-moving-ground`).

## Checked and holding

- **Round 1's fixes hold:**
  - A drag rings its target.
  - The Yard Bull steps toward the train.
  - A car that sits out is veiled on the train.
  - HIGHBALL has its word and is absent under 2 energy.
  - The Drag count stands over the caboose's roof.
  - The intro has three screens with Daisy's name and lot number.
  - The reward says the fight's closing line, "Paid 15" and "+6".
  - The chart's key has "Shut today", and the chart says "pays 30".
- **The intro's last CONTINUE** at 1024 by 768, pressed over the place where END TURN stands, did not end the turn.
- **Every control I hovered has a tooltip that says what it does,** at the window's edges too. That covers the bar,
  the plates, the intent and status chips, Heat, Drag, the flatcars, the marked and lost chips, the hand, Undo,
  HIGHBALL, END TURN, the chart's stops and days, the shop's goods and removal, the shed's piles, DONE, CONTINUE,
  SKIP, LEAVE and TITLE. No tooltip left the window.
- **Money is on the bar of every page of a run:** the intro, fights, rewards, the chart, the shop, the shed and the
  ending (LN294).
- **The chart** draws every stop's kind and each hard way's pay ahead, with the shut way dashed. It fits at all five
  sizes, with no label printed over another (LN22, B5.24, LN279 finding 6).
- **A picked card** keeps the hand in view and dashes each place it can go (L100).
- **Resize** never blanked, jumped or scrolled the page (B5.13).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Looked at the lane's `--build` copy at `0ffc3a44`, copied and served from my scratch | Build again with `pnpm yard play --build` | A sibling looker had just built that copy from the same clean tree. Building again would rewrite the folder it serves from | Build again and replay the steps above |
| 2 | Finding 1 is worst 3, not 4 | Worst 4, as a control that does the wrong thing | Undo takes the play back, and a press on the flatcar's upper half lays the card | Raise it in the fix round |
| 3 | The Devil's chips on his chest are folded into finding 3, a rule of the layout for every foe alongside | Keep the Devil as his own finding | The same line of `layout.tsx` places every foe alongside's intent; seen on four kinds of foe | Split it back out |
| 4 | Round 1 items I saw again (7 to 10) are listed with this build's evidence | Leave them to the round's carried list alone | The fixer gets fresh coordinates and frames | Drop them from `found` |

## Late notes

I read them at the start, at each append to my notes and before this report: 59 rows, LN209 to LN405, unchanged. The
result lists each row.

## Open

Each finding above is left for the fixer, worst first: 1 at worst 3; 2, 3 and 7 at worst 2; 4, 5, 6, 8, 9 and 10 at
worst 1.

## Left

- I did not re-check these live: the ten-flatcar train, a foe aboard's plate over a Heeler's head
  (`fight-three-places`), the hard reward's card row with no heading, and the Devil's fight. They are in the facts
  only.
- I did not run the input loop, the replay check or the cold read: they are the fixer's and the gate's.
- The water tower drawn over the next fight shows Clinker's panel and the next foe's opening caption at once. That is
  for the words lookers.
