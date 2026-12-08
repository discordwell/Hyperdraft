# Motion, joined: an independent look as the owner plays it

The owner, 2026-12-07 (BRIEF 5.16): "I'd like better animations for the detective game that I have: some light idle
animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for
attacking."

This note judges branch `yard-anim` at a17939f2 (its client code is 6cf66905's): the motion's two passes and the step
out of the row, merged with the trunk at b2d7cebd. It changes no code. The trunk it is measured against is the build of
b2d7cebd the owner plays (`art-runs/yard-noir/review/play-build-1208` in the main checkout). Every number comes from the
built page with the real art (final/B) in a real browser. The frames named here are in `notes/motion-join-look/`.

## The answer

- **Yes, this is the build to put in front of the owner.** It does what he asked, at both levels. Nothing the join
  touched broke. No page or console error showed in 83 enemy turns. The two pops on screen are the trunk's own (they
  happen the same on the owner's trunk build). The worst new thing is a glide: a striker steps out of the row and walks
  home in its standing painting (defect 1).
- **Idle: met.** Every fighter and bystander breathes and sways with its feet planted. At light a man's head moves 8 to
  10 px up and down and 4 to 7 px sideways (px at 1440 wide). At lively it moves 11 to 13 px and 6 to 15 px. At rest,
  light changes 2.2 to 2.3 times as much of the stage as the trunk does, lively 2.4 to 2.7 times. No figure stood dead.
- **Hit reaction: met.** 173 of 174 numbers that took HP or Block landed on the victim's hit, hurt or guard painting on
  the frame the number first showed. At light a man is knocked about 35 px and leans 5 to 6 degrees, then comes back
  through his recover painting. At lively it is 52 to 58 px and about 8 degrees.
- **Attack: met.** 69 of 70 hand-to-hand blows on Augie ended between 27 px into him and 2 px short of his front, on the
  number's frame, from wherever the striker stood. The other one is the wine cellar's old staging (defect 7). Augie
  dashes in, draws back, strikes on the number and walks home.
- **An enemy turn is a little longer than the trunk's.** Over 29 recorded turns on a held clock, a turn in which someone
  steps out is a median 333 ms longer at light, 100 to 700 ms (the most: rats stepping out in the wine cellar). Light
  and lively are 4.4% longer in all. Off equals the trunk at reduced motion on every turn, and the trunk at full motion
  within two frames.

## Verdict

| The owner's words | Light (the default) | Lively | Frames |
|---|---|---|---|
| "light idle animations" | **Met.** A man's head 8 to 10 px up and down and 4 to 7 px sideways over a breath, a lean under 1 degree, feet 0 px. A bystander 7 px. The Ragman, a boss, 6 px. Waiting figures 1 to 2 px, dim, as designed. Alive when you look at a figure, never a wobble. | **Met, a step beyond.** 11 to 13 px up and down, 6 to 15 px sideways, a lean of 1.5 to 2 degrees; the Ragman 9 px. | `idle-energy.jpg` |
| "reaction animations for when they're being hit" | **Met.** The reaction lands on the number's frame every time but once. A blow through to Augie knocks him 24 px and leans him 4 degrees; one his Block takes, 11 px and 2.4. A man about 35 px and 5 to 6 degrees, the Peacoat 20 and 3.8, the Ragman 18 and 2.8. A man comes back through his recover painting (hand to the jaw) and stands again by about 650 ms. | **Met.** Augie 46 px and 8.6 degrees (Block: 20 and 2.2); a man 52 to 58 and about 8; the Peacoat 32 and 6; a rat 91 and 9. | `jab-mugger.jpg`, `step-out-pickpocket.jpg` |
| "and the same for attacking" | **Met.** A striker that cannot reach steps out of the row, winds up, strikes on its number and walks home; 67 enemy acts carried the striker more than 60 px from its place (median 308 px, up to 799). Augie dashes in, draws back about 130 ms, strikes on the number, walks back. Weak spots: the glide (defect 1), Augie's long dash (2), the played card over his head (3), Bar Brawl from his place (4). | **Met.** The same moves, leaning further. | `step-out-pickpocket.jpg`, `picket-eight.jpg`, `cellar-dash.jpg` |

## What I played

Every press was a mouse click on the real controls (`e2e/drive.ts` `perform`; a scry's DONE by mouse). The player was
sim's greedy bot, reading the page's own save at every step. In plays 2 to 4 it rested 3 to 3.5 s at each turn's start,
as a person reads the board, so the idles could be measured in play. The hooks only loaded a seeded run or a recorded
fight.

1. **Act 1 through its boss, loose, light, 1440 by 900.** From the title by mouse: NEW RUN, LOOSE, REGULAR; then seed 5.
   Eight cases: the cold open, Tar Street, Ninth Street, the wine cellar, Ashworth's study, the elite (Twelve Dollars
   and a Watch), the Jungle under the Viaduct, the boss (the Ledger Cage). 34 enemy turns, to Act 2's card.
2. **Act 1 through its boss, extra loose, lively, 1024 by 768.** NEW RUN, EXTRA LOOSE, REGULAR; then seed 4. The same
   elite and boss among eight cases. 30 enemy turns, to Act 2's card.
3. **Act 2, Coffee on the Picket Line, lively, 1440 by 900**, from a recorded run (`run/mid/regular/1056094/358`): eight
   enemies, with a Precinct Dick, a Goon and a Sandhog striking from the back. Played on into Rosa Hears Things (the
   Bouncer, the Bookkeeper, Bootleggers, Torpedoes) until Augie died. 7 enemy turns.
4. **Act 3, The Civic Improvement Ball, light, 1024 by 768**, from a recorded run (`run/expert/regular/1056003/256`): a
   Lamplighter and a Guest from Below striking from the back. Played on through three more cases until Augie died. 12
   enemy turns.

Each play was recorded as video, and on every animation frame the stage's probe (each figure's painting, feet, head,
lean, box and painting end), the numbers, the intent chips and the plates were read. The census over those frames gives
the numbers here; the strips are cut from the videos. Then, on a held clock: 29 of the enemy turns on both builds at
every level, and three rooms at rest for 6 s on both builds at every level. One browser at a time; all closed.

## Defects and weak spots, worst first

1. **A striker glides out and back in its standing painting.** The step out is quick: the Pickpocket crosses about 470
   px in under 300 ms, a rat 780 px. At that pace it reads as a dart. The walk home is slow: 300 to 520 px over 370 to
   550 ms, still facing Augie, feet planted, a 4 px bob. That reads as a figure sliding backwards to its place, on every
   enemy turn in which someone steps out (`step-out-pickpocket.jpg`, 533 to 867 ms). It is new with the step out. The
   fix is a painting, so it is an ask: a walking or stepping painting per kind of enemy, or a turned walk home in a
   facing twin.
2. **Augie's dash to a far enemy is a jump.** His Haymaker+ on the man at the wine cellar's far end crossed 902 px in
   150 ms in his idle painting, up to 238 px in one frame at 60 a second, over the rats (`cellar-dash.jpg`, 33 to 166
   ms). A near dash (336 px in 130 ms on the Mugger) reads well. The dash's pace is older than the motion, but now that
   the walk home moves at a walking pace, the dash in stands out.
3. **The played card covers Augie's head while he draws back.** The card hangs at the play point, in the gap between
   Augie and the enemy, and the motion now has him stand there drawn back for about 130 to 170 ms before a near blow.
   For those frames his face is under the card (`card-over-augie.jpg`, 0 and 66 ms).
4. **Bar Brawl strikes from where Augie stands.** An Attack at every enemy has him throw his punches at the air from his
   place while the enemies 300 to 700 px away reel on each number (`bar-brawl.jpg`). That is the design (`augieWindUp`),
   but it reads as blows that do not reach.
5. **A crowded room is busy.** In the eight-enemy Picket Line the row stands shoulder to shoulder, and a striker from
   the back passes in front of two to five figures on the way out and back. Each is drawn in front of the row while it
   moves and nothing swaps, so it is a clean pass, but it is a lot. The Bootlegger's wind-up pulls him half out of the
   picture at its right edge before he throws (`picket-eight.jpg`, 1400 ms).
6. **The row closes a gap by sliding.** After the man in the wine cellar was killed, the rats slid right about 150 px
   over 400 ms in their idle paintings, across his draining ink (`cellar-row-closes.jpg`, 400 to 900 ms). Not checked on
   the trunk.
7. **The wine cellar with Augie up the stairs.** A rat on his left bites the air 149 px short of him. Figures left of
   Augie are left out of the step out by design; the first look called this the room's staging.
8. **A blow an enemy's Block takes whole draws no reaction.** The Peacoat stood in his idle under "-12 · BLOCKED 12",
   the one number of 174 with no reaction painting. Augie has a guard painting for this; the enemies have none.

The trunk's own, each the same on the owner's trunk build (the frames are this build's):

- A wave of two or more: each figure after the first vanishes from its waiting spot for 199 to 365 ms, then appears
  there again and walks in (all 5 such waves in the four plays; on a held clock, the elite's pair: 333 ms on the trunk,
  367 ms here; `elite-wave.jpg`, 200 to 500 ms). From a high spot it then swoops: off the Jungle's viaduct a Yard Bull
  drops into the row in under 200 ms, growing from about 100 to 340 px through the air (`jungle-wave.jpg`), since the
  walk in's time counts only the sideways way.
- The Jungle Buzzard grows 40% in one frame as the fight's first enemy turn starts, its intent chip jumping 85 px with
  it (both builds: about 256 to 360 px, 15 ms after the press; `buzzard-grows.jpg`). Loaded from a save, it does not.

Not counted as defects:

- The motion fixed one trunk fault that shows in play. On the trunk, when the Mack walks into the Jungle, the enemy row
  collapses: the Buzzard is drawn between 32 and 208 px tall for ten frames, a third of a second. Here the row holds.
- No intent chip or plate moved in any of 4,569 frames inside an enemy act across the four plays. No figure can cover an
  intent or a number: the stage is drawn under the page.

## What the join kept

- **The variant chooser.** LOOSE and EXTRA LOOSE on the new-run screen, by mouse. The extra loose run's state names
  `extra-loose`, and the run bar carries its mark.
- **The run bar.** Act, the case's days, HP, money, relics and the variant's mark, on every screen photographed at 1440,
  1280 and 1024.
- **The boss's countdown chip.** It shows over the Ledger Cage at 1440 and 1024, and it never moved while a figure
  acted.
- **The elite's take screen.** Forged Warrant or Brass Knuckles after Twelve Dollars and a Watch, at all three sizes.
- **The reward and Study screens at 1280 and 1024.** 30 screens between fights (20 rewards, the elite's and the boss's
  among them, 7 Study, 3 Fence) were each photographed as they came, then resized live to 1280 by 720 and 1024 by 768.
  In the contact sheets nothing is cut or overlapped. A Study screen keeps its scroll after an upgrade, so its first row
  can sit under its header until scrolled back.
- **A waiting wave at the picture's edge.** Every waiting figure stood inside the picture or inside its opening (the
  cold open's window, a doorway). Its box reaches 5 to 12 px past the picture only where it is clipped to the opening.
- **The motion level through a reload and a variant change.** LIVELY chosen by mouse on the title is stored; after a
  reload the settings show LIVELY; choosing EXTRA LOOSE leaves it LIVELY; the run starts on extra loose; after another
  reload the run's settings drawer still shows LIVELY.
- **Run recording.** On a page with no test hooks, the cold open played to its end by mouse. The case's end sent one
  record to `runlog` (1,095 bytes), and the outbox and the player's id were kept.
- **Both variants replay with the class timing.** Each of play 2's 18 hand-to-hand blows on Augie, on extra loose,
  landed in him on its number after its step out, which needs the store to hand the timeline the steps as it does on
  loose.

## An enemy turn against the trunk's

Each length runs from the END TURN press (the bot's own end of turn, spends and all, by mouse) to the page taking
presses again, on a held clock stepped 1000/30 ms a frame, so one frame is the resolution. The trunk is the owner's
trunk build; "trunk, reduced" is that build with REDUCED motion.

| Fight (most enemies) | Turns | Trunk | Trunk, reduced | Off | Light | Lively | Light's most over the trunk |
|---|---|---|---|---|---|---|---|
| The cold open (1) | 1 | 3600 | 3600 | 3600 | 3600 | 3600 | +0 |
| Ninth Street (2) | 1 | 4467 | 4467 | 4467 | 4800 | 4800 | +333 |
| The wine cellar (4) | 2 | 5367 | 5400 | 5400 | 6000 | 5983 | +700 |
| Ashworth's study (3) | 1 | 4333 | 4333 | 4333 | 4600 | 4567 | +267 |
| The elite (3) | 2 | 4250 | 4216 | 4216 | 4617 | 4583 | +400 |
| The Jungle (3) | 1 | 2900 | 2900 | 2900 | 2900 | 2900 | +0 |
| The boss (2) | 2 | 4033 | 4033 | 4033 | 4284 | 4284 | +367 |
| Coffee on the Picket Line (7) | 3 | 5156 | 5178 | 5178 | 5378 | 5378 | +600 |
| Rosa Hears Things (8) | 4 | 5558 | 5592 | 5592 | 5742 | 5733 | +300 |
| The Civic Improvement Ball (4) | 4 | 4933 | 4967 | 4967 | 5133 | 5125 | +333 |
| The Man in the Rain (3) | 4 | 4817 | 4792 | 4792 | 4908 | 4908 | +366 |
| The Lamplighter's Round (3) | 3 | 4467 | 4433 | 4433 | 4578 | 4578 | +400 |
| The Dead Cart (3) | 1 | 4900 | 4867 | 4867 | 5000 | 5000 | +100 |
| **All 29** | 29 | 137.6 s | 137.7 s | 137.7 s | 143.7 s | 143.5 s | median +134 ms |

Mean ms per turn in each fight. Turns are from plays 1, 3 and 4 (ten of play 1's 34, every one of plays 3 and 4).

- **Off equals the trunk at reduced motion on all 29 turns, frame for frame,** and the trunk at full motion within two
  frames (the trunk's own full and reduced differ by as much).
- **Light and lively add the steps out and the heavier wind-ups.** 19 of 29 turns are longer by more than a frame, by a
  median 333 ms (100 to 700 ms); over all 29 the median is 134 ms and the whole is 4.4% longer. A turn in which nobody
  steps out is as long as the trunk's. Lively is never longer than light.
- **On the live clock it is the same.** The 53 recorded turns of plays 1, 3 and 4 took 232.8 s as played, against 223.9
  s for the same turns on the trunk's held clock (4.0% longer; the most +689 ms, the wine cellar). The longest enemy
  turns in play, 6.1 to 6.5 s, are in rooms of four to eight enemies; the trunk takes 5.6 to 6.3 s over the same.

## Is this the build to put in front of the owner?

Yes. Against his sentence it meets all three asks at light and goes a visible step further at lively, which is the step
beyond he asked to be able to play (BRIEF 5.11). Every hand-to-hand blow now ends in Augie on its number, where on the
trunk a blow from the back of the row landed in the air (300 to 700 px short, by the motion stage's own measure). The
cost is about a third of a second on an enemy turn in which someone steps out. Nothing the trunk brought broke in the
join: the variant chooser, the run bar, the boss's clock, the elite's take screen, the reward and Study screens at 1280
and 1024, the waiting waves, the settings and the run records all behave as on the trunk.

Tell him about the glide (defect 1) before he finds it: it is the one new thing that looks unfinished, and its fix is a
painting. The two pops he may see (a wave's later figures, the Jungle Buzzard) are the trunk's and are not this build's.

## Frames

| File | What it shows |
|---|---|
| `idle-energy.jpg` | The elite's room at rest for 6 s, held clock, 1440 wide: what changes by more than 24 levels, top to bottom the trunk (38,271 px), off (0), light (83,267), lively (96,448). |
| `jab-mugger.jpg` | Augie's Jab on the Mugger at light: the dash, the draw back, the blow on the number, the Mugger's hit, his recover painting, idle by about 650 ms. |
| `step-out-pickpocket.jpg` | The Pickpocket steps out from behind the Mugger at light, lands on Augie on the number (266 ms) and glides home facing him (533 to 867 ms). |
| `picket-eight.jpg` | Eight enemies at lively: a Goon and a Sandhog step out through the row; the Bootlegger winds up half out of the picture (1400 ms). |
| `cellar-dash.jpg` | Augie crosses 902 px of the wine cellar in 150 ms in his idle painting, over the rats, to his Haymaker+. |
| `card-over-augie.jpg` | The played Jab hangs over Augie's head as he draws back (0 and 66 ms), then he strikes from under it. |
| `bar-brawl.jpg` | Bar Brawl at lively, 1024 wide: Augie punches the air from his place while three enemies reel in turn. |
| `cellar-row-closes.jpg` | After the kill, the rats slide right to close the row, across the man's draining ink. |
| `elite-wave.jpg` | A trunk fault, on this build: the elite's second Goon is gone from its waiting spot from 200 to 500 ms, then walks in. |
| `jungle-wave.jpg` | A trunk fault, on this build at lively, 1024 wide: three wait on the viaduct; each drops into the row through the air in under 200 ms, the later ones first vanishing. |
| `buzzard-grows.jpg` | A trunk fault, on this build: the Jungle Buzzard grows 40% between 50 and 100 ms, as the first enemy turn starts. |

The tools for this look (the driver, the census over the probe, the strip cutter, the held-clock turn census) were
scratch and are not committed. The held-clock captures used `notes/motion-tools/capture.ts`.
