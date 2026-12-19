# T7 r2 p0: looker, first-timer

Stage T7 (the slice) of `last-train` (*Last Train*), round 2. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`).

**In one line.** The slice plays from the title to an ending by mouse at both sizes, with no page error and no dead
control. What still hurts a first-timer most: a hit that takes a car looks the same as a hit on Daisy, and at 1024 by
768 a card dropped on a flatcar's own deck lands on the Heeler standing over it.

## What I played

The lane's client at its head (`0ffc3a44`; no client path changed since round 1's checkpoint), copied to my scratch
and served by my own play server, with its run logs in my scratch. One browser in the machine's browser slot. Both are
closed.

- **1440 by 900, Regular.** Title, the three intro screens, the Yard Gate (won), the Heelers (won), the chart, the
  shop, the Brand Inspector (hard, won at 19 of 80), Long Siding and a card, the Rustlers (day 5, forced), and the
  Hangman Express. I lost the boss on turn 3 and saw the losing ending. 103 actions.
- **1024 by 768, Hard, motion lively.** Settings, the intro, the Yard Gate (won), the chart on day 2, the Heelers
  (won), the deck drawer, the engine shed, and turn 1 of the Brand Inspector. Mid-fight I resized to 1280 by 720, 1920
  by 1080 and back to 1024 by 768. 38 actions.
- I pointed at every control and mark on each page and read its tooltip.
- The console logged no line in either run. Both run logs replay through `pnpm sim:runlog`: 2 runs, 141 decisions,
  0 refused (one lost, one unfinished).

## Findings

Worst first. `worst` is 1 to 3. No finding stops play, so none is 4.

| # | Worst | Finding |
|---|---|---|
| 1 | 3 | A hit that takes a car looks the same as a hit on Daisy |
| 2 | 3 | At 1024 by 768 a card dropped on a flatcar's deck is played on the Heeler over it |
| 3 | 2 | A foe's fall still makes the stage jump |
| 4 | 2 | The card the hook holds vanishes, and the Strength it gives is never said |
| 5 | 2 | A stop today shuts tomorrow's stops, and the chart says so only tomorrow |
| 6 | 2 | The second intro screen is a bare stand-in: a desk in a field, and no Devil |
| 7 | 2 | Clinker talks in every fight and is never shown |
| 8 | 2 | Act 1 on starters is dull: whole fights of Headbutt, Headbutt, Brace |
| 9 | 2 | The fight is a parked train in a green pasture, not an escape from Hell |
| 10 | 2 | A Cinder's and the Ear Tag's tooltips promise a car that fires |
| 11 | 1 | Long Siding names "the cap of eight" to a player with three flatcars |
| 12 | 1 | A fight with a deadline is drawn twice on the chart |
| 13 | 1 | After a hard fight the fitting page and the card page have no heading |
| 14 | 1 | The flatcar number on a car's marker sits in the ring a cost wears |
| 15 | 1 | The card words mix car and carriage, fire and activate, and "run" means a pass |
| 16 | 1 | The Rustlers' closing line says they took the fire bucket, and nothing was taken |
| 17 | 1 | The Cash Cow is named and not pictured |
| 18 | 1 | The title's mark is still a lightning bolt |
| 19 | 1 | The intro's picture starts under the run bar |

### 1. A hit that takes a car looks the same as a hit on Daisy (worst 3)

- **What I saw.** Some foe hits fall on a car, and some on Daisy. A hit on a car costs her no health, and the car is
  lost if any of it gets past her Block. Each foe takes turns between the two. At rest the chip is the same arrow and
  number either way, and no car on the train is marked.
  - Run 1, the Heelers, turn 2. Both chips read ↗9, and I had 10 Block. Heeler 2's hit took Double Shift, which I had
    just laid on flatcar 2. Daisy lost nothing. On turn 3 the Heelers' hits went to Daisy.
  - Run 1, the Brand Inspector, who stood on my Coal Shovel car. Turn 2's ↗13 met 10 Block, and Daisy took 3. Turn 3's
    ↗16 met 5 Block: the Coal Shovel was knocked loose, and Daisy took nothing.
  - Run 2, the Heelers. On turn 1, 12 damage against 10 Block cost Daisy 2, and my car stayed. On turn 2, 9 against 5 took
    the Headbutt car off flatcar 3, and Daisy took nothing.
- **Why it matters.** The player cannot tell which turn to guard a car on, or which flatcar to leave empty. A hit that
  costs no health reads as a lucky turn until the car is gone (L74, LN219).
- **Where it comes from.** Each foe's moves take turns between the two kinds (`yard/games/last-train/content/foes.ts`:
  the Heeler's Snap and Nip the Heels, the Inspector's Hot Iron and Brand the Car). I did not point at the chips on the
  turns I lost a car, so I cannot say whether the hover names the car.
- **See it again.** Start a Regular run, lay a card on a rear flatcar in the Heelers' fight, and end two turns with
  less Block than the two hits.
- It waits on the open ask `T7-early-named` (gameplay), which gives the screen the cars a hit names.

### 2. At 1024 by 768 a card dropped on a flatcar's deck is played on the Heeler over it (worst 3)

- **Where.** Run 2, Hard, 1024 by 768, the Heelers, turn 1.
- **What happened.** I dragged a Headbutt onto flatcar 3's deck, at (775, 290). While I held it there, the tooltip
  said "Flatcar 3: free. Drag a card from your hand onto it." The drop ring went round Heeler 2, and the drop played
  the card on Heeler 2. Dropped higher, on the sky over the car at (775, 220), the card was laid.
- **Why.** Each Heeler's target box reaches up over the bottom half of every flatcar. At (470, 300), (560, 295) and
  (640, 300) the page's element under a picked card is a Heeler's "Play Headbutt on Heeler" button. The dogs also overlap
  each other and hide the cars' wheels, the same at 1280 by 720 (LN222).
- **The way on.** Undo takes the play back. `screen.covered` lists the same boxes.

### 3. A foe's fall still makes the stage jump (worst 2)

- **Run 1, the Rustlers.** When the Heeler fell, the Rustler moved about 300 px to the right between two frames about
  300 ms apart. His health plate and chips vanished and came back at the new place. Daisy's plate moved 25 to 45 px.
- **Run 1, the Yard Bull's fall.** For a frame the car veils, the flatcar markers and the Heat chip stood left of the
  cars they belong to.
- **The boss.** The Hangman Express jumped right when the Hook Car fell.
- B5.13-resize and the slice's "nothing pops in" both ask for no jumps. Round 1's finding 8 is still open.

### 4. The card the hook holds vanishes, and the Strength it gives is never said (worst 2)

- **Run 1, the Hangman Express, turn 1.** The Hook Car took Brace off flatcar 5. The Express's Strength went from 0 to
  +4: 1 from its own move, and 3 for the held card. Its Strength tooltip says only "Each of its hits deals that much
  more."
- **Turn 2.** Flatcar 5 said "Flatcar 5: free". Nothing on the screen showed that the Hook Car still held Brace.
- **When the Hook Car fell.** The Express's Strength dropped to +2, and its hit from 12 to 9, with no word why.
- LN286 asks for the count of cards the hook holds, with a sentence.

### 5. A stop today shuts tomorrow's stops, and the chart says so only tomorrow (worst 2)

- **Run 1, day 3.** Day 4's tooltip said "It can still hold: ... a stop at the water tower, the engine shed or the
  shop (2 left this act)." I took the shop.
- **Day 4.** The stops were shut: "No stopping two days running." The Rustlers had to be fought by day 5, and day 6 was
  the boss. After the hard fight on day 4 left me at 25 of 80, no stop was open before the boss.
- **Hard, day 2.** "Take one more fight first; then the stops open." This too shows only on the day.
- A route cannot be planned when the cost of a choice shows up the day after (L20, LN22).

### 6. The second intro screen is a bare stand-in: a desk in a field, and no Devil (worst 2)

- **What it shows.** A flat dark desk on a green field, under a green and a yellow disc. It holds no cow and no Devil.
  Over it the Devil speaks three lines ("Name?", then "Not down here. Down here you're lot nine hundred and four.").
- **Why it matters.** This is the owner's first minute, and a cold player reads the screen as unfinished. The brief
  allows a stand-in, and `panel.devil_desk` is Codex's to paint (LN374), so this stays open until Codex paints it.

### 7. Clinker talks in every fight and is never shown (worst 2)

- **Where he speaks.** "CLINKER" speaks the first fight's caption and the closing line on most rewards, and a card is
  named Clinker's Rake.
- **What is missing.** No screen pictures him or says who he is. A cold player cannot place him: the cow's friend, the
  stoker, or the engine.
- The open ask `T7-scene-days` (gameplay) holds the scenes between fights that would bring him in. Round 1's finding 5
  is fixed for Daisy, whose name the intro now says.

### 8. Act 1 on starters is dull: whole fights of Headbutt, Headbutt, Brace (worst 2, data for T5)

- **The Brand Inspector, turns 3 to 7 (run 1).** Each turn was Headbutt, Headbutt, Brace. The only car that ran was
  the Mail Car. Heat sat at 2 the whole fight with nothing to spend it. The Coal Shovel sat out under the Inspector,
  then was knocked loose.
- **The Rustlers on day 5.** Six turns played the same way. The Rustler's "Boards" did nothing, because I had five
  empty flatcars.
- **Long Siding.** It took a card from every hand and gave me two flatcars I had nothing to put on.
- The screen draws what the train does. That the train does little is LN224's data for T5.

### 9. The fight is a parked train in a green pasture, not an escape from Hell (worst 2)

- **What the fight shows.** The train stands still in a fenced green field at dusk, under the riders in the smoke.
  Nothing passes, and no rods move.
- **What the intro shows.** The intro's own pictures show Hell's canyons and a train at speed.
- A first-timer sees a parked train being attacked (LN221). The open ask `T6-moving-ground` (harness) covers it, and so
  does the Theatre that LN368 names, which is not merged.

### 10. A Cinder's and the Ear Tag's tooltips promise a car that fires (worst 2)

- **The Cinder.** Its face says "Lay it for 1: a dead car." Its tooltip in hand says "it couples on when you end the
  turn and fires by itself every turn" (`client/fight.tsx` line 192). The Ear Tag's tooltip says the same.
- **The Ear Tag.** Its face shows no cost and says "Hard puts it in your deck, and nothing takes it out." Laying it on
  flatcar 3 cost 1 energy and took it out of the draw for that fight.
- B5.29-page-says. The Ear Tag's face words wait on the open ask `T7-ear-tag-words` (gameplay).

### 11 to 19 (worst 1)

- **11. Long Siding** says "Your train has two more flatcars, past the cap of eight." I had three flatcars, and nothing
  had shown a cap. Filed `T7-siding-cap` (gameplay, `mechanics/train/words.ts`).
- **12. A fight with a deadline is drawn twice.** It is drawn on today's way and again on its last day: the Rustlers on
  days 4 and 5 (run 1), and the Brand Inspector on days 2 and 4 (run 2). The act reads as two fights.
- **13. No heading after a hard fight.** After the Brand Inspector, the fitting choice is two cards with no heading.
  The card choice after it has no heading either, and loses "THE BRAND INSPECTOR: BEATEN".
- **14. Flatcar numbers.** A coupled car's card marker carries its flatcar number in the same ring a card's cost wears.
  It reads as the cost.
- **15. The card words mix terms.**
  - Double Shift: "Fire your rearmost car" on Play, then "Activate the preceding carriage again" on Couple.
  - Coupling Rod: "Swap two carriages."
  - Bellows: "made Heat this run", where "run" means a pass of the train.
  - These are the train module's words (gameplay), under the open asks `T7-cold-words` and `T7-car-words`.
- **16. The fire bucket.** The Rustlers' closing line is "They've jumped off with our fire bucket. They always get
  something." Nothing left the deck or the train.
- **17. The Cash Cow** speaks the shop's header and is not pictured.
- **18. The title's mark** is still a lightning bolt beside LAST TRAIN (LN305, LN312, LN313). The corner marks fit:
  CowTrain's is a cow's head, and CowTrans's is a shield.
- **19. The intro's picture** starts under the run bar at both sizes, so its top edge is hidden (`T7-intro-bar-room`,
  harness).

## Fixed since round 1, as played

- A press on any hand card picks it up, and a press on its target plays it (round 1, finding 3).
- A car that sits out under Drag is veiled, and Drag's tooltip counts from the back (finding 7).
- The intro names Daisy and her lot number, so the losing line's "nine hundred and four" lands (findings 5 and 16).
- A day fought straight in reads "Heelers. Fought here." (finding 4).
- The chart says "pays 30, a fitting and a card", and says what a fitting is (finding 6).
- The chart's key has "Shut today" (finding 12).
- HARD's tooltip names the Ear Tag. Each fight's closing line is on its reward.

## Read against the owner's rows

- **LN210 holds.** The intro says the plot in the owner's words, over a cow in line and then the cow in the cab of the
  stolen engine.
- **LN211 holds.** Headbutt, Heelers, Yard Bull, Pen Ultimate, Cud Junction, Lowing Bend, Hornswoggle Siding, the Cash
  Cow, and CowTrans's rules being "a load of bull".
- **LN214, LN215 and LN218 hold.** Each card is played or laid. A laid card couples on at the turn's end and fires from
  the engine back. The draw pile shrinks by each car.
- **LN219 holds in kind.** Foes lay Drag, board a car, knock cars loose and hook the rear car. Which car a hit takes is
  hidden (finding 1).
- **LN220 holds for the first boss.** The Hook Car takes the rear car.
- **LN221 holds in part** (finding 9). **LN222 holds**, except where the Heelers cover the cars at 1024 by 768
  (finding 2).
- **LN304, LN308 and LN311 hold.** The title reads Last Train. CowTrain and CowTrans are on the title, in Clinker's
  first line, in the Inspector's "CowTrans brand inspection" and in the Cash Cow's "CowTrain scrip".
- **LN305, LN312 and LN313 hold for the corners only** (finding 18).
- **LN371 and LN374 hold.** Every figure, card and car I met had a painted picture. The intro's desk is a drawn
  stand-in (finding 6).
- **L74, L140, B5.13-resize, LN294, B5.4.** Combat reads by chips with tooltips, and statuses sit under their owner.
  No control was clipped. A resize across three sizes and back did not blank or pop. The money was on every page of both runs,
  and every control I pointed at had a tooltip.

## Late notes

Read at the start, at each append to my notes and before this report: 59 rows, LN209 to LN405, unchanged since my
first read. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I served the lane's built client, a copy of `packages/shell/dist/last-train` at the head, from my own play server | `pnpm yard play --game last-train --build` | The client was already built at `0ffc3a44`, the lane's head, and no client path had changed. A second build on a loaded machine adds nothing | Rerun with `--build` |
| 2 | Finding 1 is worst 3, not 4 | Worst 4 | The player can go on, and the hover may name the car | Raise it in the fixer's round |
| 3 | Finding 2 is worst 3 | Worst 2, since Undo recovers it | The tooltip on screen says the flatcar while the drop plays at the dog, which is the same class round 1 rated 3 | Lower it in the fixer's round |
| 4 | The dull Act 1 (finding 8) is a slice finding marked as data for T5 | A gate finding for this stage only | The brief counts a dull slice as a finding, and LN224 belongs to T3 and T5 | Move it |
| 5 | Long Siding's words went to gameplay as an ask (`T7-siding-cap`) | Leave them to this stage's fixer | The words are in `mechanics/train/words.ts`, the gameplay lane's | Decline the ask |

## Open

Each finding above is open, because I fix nothing. The fixer of this round takes them. The result's `open` gives each
one with its asks.

## Left

- I did not win a run. Regular was lost at the Hangman Express on day 6. Hard stopped at the Brand Inspector on day 4.
- I did not play Act 2 or Act 3, or a train past five flatcars (LN290: with five, the cow in the cab is about 45 px
  wide at 1440 by 900).
- I did not try motion off or light, or touch.
- I did not point at the intent chips on the turns a car was lost (finding 1).
