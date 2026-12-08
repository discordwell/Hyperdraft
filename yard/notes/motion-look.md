# Motion: an independent look, as the owner would see it

The owner, 2026-12-07 (BRIEF 5.16): "I'd like better animations for the detective game that I have: some light idle
animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for
attacking."

This note judges branch `yard-anim` at c331fa84 against its starting commit ab36434d. It changes no code. Every number
below comes from photographs of the built page, not from the stage's tests. The frames named here are in
`notes/motion-look/`.

## The answer

- **At rest, light is a little more alive.** Every fighter now breathes about twice as far as before. Its head also
  sways sideways, and its feet stay planted. If you look at one figure, you see it breathe. Across the room, at arm's
  length, it is still easy to miss: a man's head travels 7 px over a breath of about 3.8 s, so it moves at most about
  6 px a second.
- **In a fight, light is cleaner but not bigger.** Each reaction now lands on the frame its damage number shows. Before,
  it came one or two frames late. A burst holds the victim's hurt painting until the last blow. A gunman fires from his
  place instead of running at Augie. But the commonest blow, a regular hitting Augie, knocks him 18 px, against 24 px
  before. The Peacoat and the Ragman reach 65 px, against 90 px before. The stage punch is 3 px for one frame. The
  impact star is 18 px, and for its first two frames the paper flash covers it. Side by side, a Mugger's swing at light
  looks almost the same as at the start (`mugger-swing.jpg`).
- **Would the owner say "a little bit more alive"?** At rest, yes, a little. In a fight, he would see that blows land in
  time, but he would not see that they got bigger, because they did not. Overall, partly.
- **Is lively a real step beyond?** For the idle, yes. A head moves 10 px up and down and 8 to 10 px sideways, and every
  few seconds a figure shifts its weight. For hits and attacks, it is a small step: knocks 1.3 times as big, a 24 px
  star, a 6 px punch. In a fight it plays almost like light.
- **The worst thing on screen is not new.** A wave of waiting figures walks in at the end of an enemy turn. The whole
  enemy row then shrinks to nothing and swells back several times, for about 1.2 s at the start and 1.7 s now. The
  intents fall to the floor and climb back. The fix for Big Sal's walk-in does not cover this case. On this build the
  collapse also starts on the wave's first frame and lasts half a second longer (defect 1).

## Verdict

| Ask | Light (the default) | Lively | Frames |
|---|---|---|---|
| Idle | **Partly.** A man's head moves 6 to 7 px up and down (start: 3 to 4 px) and 5 to 6 px sideways (start: none). The chest moves against planted feet, and nearly twice as much of the stage changes over 6 s. You see it when you look at a figure, not at a glance. No jelly and no tearing. | **Met.** 9 to 10 px up and down, 8 to 10 px sideways, and a smooth weight shift of about 1 degree every few seconds. | `idle-energy.jpg` |
| Hit reaction | **Partly.** The reaction lands on the number's frame. A burst holds until its last blow and recovers once. The victim now leans away 3 to 4 degrees. But the knock is no bigger than before (Augie: 18 px, against 24 px) and still sits under a painting swap that moves the head 30 px. | **Partly.** Knock 23 px, lean 4.6 degrees, star 24 px. A modest step. | `burst-on-augie.jpg`, `mugger-swing.jpg` |
| Attack | **Partly.** Contact lands on the number. A gunman stays in place. Heavy and boss enemies rise and pull back before they strike. Augie walks home sooner after a Jab. But a regular's swing is the same 90 px lunge as before, heavies now reach less (65 px against 90 px), and Augie still stands about 170 ms at his target before he punches. | **Partly.** The same moves with a little more lean. | `jab.jpg`, `ragman-blow.jpg`, `gun-burst.jpg` |

## What I did

- Built both clients with the real art (`YARD_ART_OUT=…/final/B`): the head, and the starting commit's client built
  from `git archive` in a scratch folder.
- Picked real fights from `loops/frames.jsonl`, the bots' recorded play:
  - Hallway: Ninth Street Shakedown, a Mugger, a Pickpocket and a Goon, with three more waiting.
  - Elite: Twelve Dollars and a Watch, the Peacoat's Two Swings and two Goons.
  - Boss: Sorkin's Vault, the Ragman, two Ragpickers and a Debtor.
  - Also: Hale on the Long Stair, Dunne at Sluice Gate Nine, the wine cellar's rats, the Torpedo's burst, and a
    five-enemy room (`v2-crowd5`).
- Played the hallway, the elite and the boss by mouse on the live clock with video at 1440 by 900, at off, light and
  lively, and the hallway and the elite and the boss on the starting build. Played the cellar at 1024 by 768 at light.
  The hooks only opened each fight and read what was legal. Every press was a mouse click on the real controls.
- Stepped a held clock 1000/30 ms a frame through the same presses on both builds, and photographed every frame.
- Measured the idle from the photographs by matching each figure's head, chest and feet regions against the first
  frame, and measured how much of the stage changes over 6 s. The stage's probe gave only each figure's rest box and its
  feet x.
- One browser at a time. All of them were closed. The scratch tools are not committed.

## Defects and weak spots, worst first

1. **A wave walking in collapses the enemy row (pops; intents fall).** At the end of the hallway's first enemy turn,
   three waiting figures walk in from behind Augie. Every enemy then shrinks to 17 px tall, comes back at 50 to 280 px,
   shrinks again, and so on for about 1.8 s. Each enemy's intent chips drop to the floor line and climb back.
   - Count of frames where an enemy stands under 60% of a man: 50 frames (1.7 s) between 2100 and 3933 ms, light and
     lively alike. The starting build has 36 frames (1.2 s) between 2567 and 3833 ms. At off there are none, because the figures appear in place.
   - On this build the collapse starts on the wave's first frame. On the starting build the row first slides for
     0.4 s.
   - So it was there before, the defect-1 fix (an arrival read at its final slot) does not cover a wave crossing the
     row, and this build makes it start sooner and last longer.
   - It happens at every wave of waiting figures, at both sizes, in real time too (seen in the video).
   - Frames: `wave-in.jpg` (top row start, bottom row light). It needs a regression test on a wave-in. The existing
     one covers Big Sal's walk-in only.
2. **Hits and attacks at light are about the size they were.**
   - For the blows a player sees most, Augie's knock is 18 px against 24 px before. A heavy or a boss reaches 65 px
     against 90 px before. The stage punch (3 px, one frame) cannot be seen.
   - The impact star is 18 px. For its first two frames it sits on the victim's white paper flash, and then it shrinks.
   - The lean (3 to 4 degrees) is the one new thing a player can see in the reaction.
   - What the player notices most in a hit is still the painting swap. That swap is not new.
   - BRIEF 5.10 asks for things that pop. Light is safe, and lively hardly goes further for hits.
3. **Augie still stands at his target before he punches.**
   - On a Jab he dashes about 190 px in 100 ms. He then stands in his idle painting for about 170 ms, drawn back about
     9 px, before the punch painting comes. That reads as waiting, not as a wind-up (`jab.jpg`, light row,
     300 to 467 ms).
   - Before, he stood there 167 ms with no pull back. The walk home now starts at 867 ms instead of 1033 ms, and that is
     an improvement.
4. **A raise painting holds a long time, and the blow lands on a raised hand.**
   - Hale shows his attack painting (an arm raised) at 600 ms, and his blow lands at 1200 ms. He holds the raise for
     600 ms. During that time a -5 lands on him with no visible flinch.
   - The "chop" is the same painting, moved 66 px with a 7 degree lean (`hale-raise.jpg`).
   - The same holds for every raise painter: the Yard Bull, the Flatfoot, Benny, the Picket Captain, the Sandhog and
     the Bootlegger.
   - Contact paintings for these figures are already on the builder's list of paintings to ask for.
5. **The heavy and boss wind-ups add time, but you see little in it.**
   - Elite and boss enemy turns are 133 ms longer, which matches the beats the design names.
   - In that time the Ragman rises 22 px, pulls back 30 px and leans 3.4 degrees. At arm's length that reads as a
     pause.
   - The Peacoat rises 25 px, pulls back 30 px, then holds still about 230 ms before his swing.
6. **At off, the longer beats still run.** With reduced motion, the elite and boss turns are still 133 ms longer than
   at the start (held clock: elite 4400 to 4533 ms, boss 4300 to 4433 ms), with nothing moving in that time. A player who
   turned motion off waits for a wind-up that is not drawn.
7. **Pose swaps still jump.**
   - Hurt to idle moves Augie's head about 30 px in one frame. A Mugger's attack to idle changes his drawn height by
     80 px in one frame.
   - The settle squash the design added does not hide this. It needs in-between paintings: a recovery, a guard.
   - This is not new.
8. **Two figures can breathe in step for a while.**
   - In the hallway's first 6 s, Augie and the Goon move together (correlation 0.95).
   - Over 30 s no pair in either room correlates above +0.34, so they drift apart. Rates within 10% take about 20 s to
     drift half a breath.
   - They stand at opposite ends of the screen, so this is minor.
9. **Same kind, same move.**
   - The four rats in the cellar bite one after another with the same 69 px hop and the same 4 degree lean. Two Goons
     lunge 95 and 96 px. Augie cuts between hurt and idle every 400 ms.
   - This was the same before.
10. **After a wave-in, the row keeps creeping after input opens.** The enemy row keeps resizing for seconds after the
    page takes presses again, so plates and intents keep sliding: about 100 px over 1.7 s in the 30 fps capture, and
    1 to 3 px after 6 s. This is the same on both builds.
11. **The bystander barely changed.** Old Tuesday's head moves 4 px (start: 3 px). Her feet no longer slide, though:
    3 px before, 0 px now.

Not counted as defects:

- The intent chips sat 2 to 3 px further left on one frozen lively page than at the start. Their boxes read 817.3 or
  819.8 px from load to load at either level. That is the chip shift between page loads that the other run is fixing.
- In the cellar, Augie stands small at the far door while his plate and his numbers sit at the bottom left. Enemies
  swing at the air. That is the room's staging, the same on both builds.

## Lengths compared with the starting commit

Each length runs from the press to the page taking presses again.

Held clock, 30 fps steps:

| Press | Start | Light | Lively | Off |
|---|---|---|---|---|
| Hallway end turn (Mugger, Pickpocket, Goon, a wave of three) | 4567 ms | 4567 | 4567 | 4567 |
| Elite end turn (the Peacoat's two swings, two Goons) | 4400 | 4533 | 4533 | 4533 |
| Boss end turn (the Ragman, two Ragpickers, a Debtor) | 4300 | 4433 | 4433 | 4433 |
| Jab on the Mugger | 800 | 800 | 800 | |
| Sucker Punch killing on its first blow | 1367 | 1367 | | |
| Hallway end turn, skipped by a click at 967 ms | 1967 | 1967 | | |

By mouse on the live clock:

| Press | Start | Light | Lively | Off |
|---|---|---|---|---|
| Hallway enemy turn | 4553 ms | 4546 | 4561 | 4554 |
| Elite enemy turns (two turns) | 3965, 3764 | 4115, 3861 | 4086, 3846 | 4069 |
| Boss enemy turns (two turns) | 3776, 3486 | 3903, 3601 | 3920, 3603 | 3917 |
| Jab | 782 | 781 | 780 | 788 |
| Haymaker (a heavy blow) | 800 | 832 | | |

Card plays take as long as before, except a heavy blow, which is 32 ms longer. Enemy turns with a heavy or a boss are
about 100 to 150 ms longer. No click waits on motion: the page takes the next press when the replay ends, as before.

## The checks

- **Off stands still.** On the held clock and on the live clock, two photographs 3 s apart are identical. At off the
  stage draws exactly the frozen page's figures. In an enemy turn at off, only the paintings cut, and no figure moves.
- **The frozen page stands still and is unchanged.** At light, lively and off, two photographs 3 s apart are identical
  in the hallway, the elite and the boss. At light and off the frozen page is identical, pixel for pixel, to the
  starting build's.
- **Resize mid-animation.** I resized from 1440 by 900 to 1024 by 768 at 967 ms into the hallway enemy turn, while the
  Mugger was recovering. Each frame I compared after it (at 1000, 1067, 1300 and 5233 ms) matches a page that started at
  1024 by 768: the same figure feet (one figure off by 1 px), the same plates and chips. Knock, lunge and shake now scale with the canvas: at 1024 the knock is
  12 px and the lunge 68 px, against 18 px and 96 px at 1440.
- **A kill during a multi-hit.** Sucker Punch on a 2 HP Pickpocket kills it on the first blow. The second blow is not
  thrown. The Pickpocket holds its hit painting, leans 6 degrees and drains. Augie walks home at 1000 ms, against
  1600 ms at the start. Nothing reacts after death, and nothing is stuck.
- **A skip.** A click during the enemy turn plays the rest fast, as before: idle at 1967 ms on both builds. After it
  every figure is home in its idle painting. The wave-in collapse still shows, compressed.
- **Two enemies in a row.**
  - Hallway: the Mugger at 700 ms, then the Goon at 1700 ms.
  - Elite: a Goon at 2267 ms, then a Goon at 2833 ms.
  - Boss: four in a row, 530 to 600 ms apart.
  - In each case the second wind-up starts after the first attacker is home. Augie returns to idle for 270 ms or more
    between blows. Nothing overlaps.
- **Chips, plates and numbers during blows.** None moves during a wind-up, a lunge, a knock or a punch. They move
  only when the row resizes (defect 1, defect 10) and when a block chip appears.
- **Cards.** No figure, mark or punch reaches the hand.
- **The setting.** I opened the settings menu by mouse and chose each motion option.
  - LIVELY changed the fight at once: skew up to 1.0 degree, heads 9.5 to 9.8 px.
  - LIGHT returned it to 0.5 degree and 7 px.
  - REDUCED stopped it.
  - AS THE SYSTEM SAYS gives light.
  - Each choice is saved.
- **Not checked:** a hit blocked whole, a Bleed tick, debuffs and buffs, Augie's attack at every enemy, and a thrown
  bottle (the recorded bottle fight's end of turn did not play). I did not run `pnpm game`, because no code changed.

## Numbers

Idle, from the photographs, 6 s of rest (the five-enemy room also over 30 s). Each cell gives the head's movement up
and down, then sideways.

| | Start | Light | Lively |
|---|---|---|---|
| A man (Augie, Goon, Mugger, Pickpocket), head | 3-4 / 0 px | 6-7 / 5-6 px | 9-10 / 8-10 px |
| A man, chest | 2-3 px | 6-7 | 9-10 |
| Feet | 0 | 0 | 0-1 |
| Big Sal, head | 4 / 0 | 7 / 3 | 9 / 7 |
| Old Tuesday (bystander), head | 3 / 3, feet 3 | 4 / 3, feet 0 | 5 / 5 |
| Waiting figures | 1 | 1 | 1 |
| Stage pixels changing by more than 24 levels in 6 s (hallway) | 54k | 95k | 115k |

Blows, from the frames:

| Blow | Start | Light | Lively |
|---|---|---|---|
| The Mugger on Augie: knock, lean, hurt painting, reaction against the number | 24 px, none, 167 ms, a frame late | 18 px, 3.4°, 233 ms, same frame | 23 px, 4.6°, same |
| The Peacoat's two swings on Augie | 23 px; back to idle between swings; second number shows on his idle | 29 px, 5.3°; hurt held 600 ms | 37 px, 7.0° |
| Jab on the Mugger: knock, lean, hit painting | 24 px, none, 200 ms, a frame late | 22 px, 3.0°, 267 ms, same frame | 28 px, 3.8° |
| The Torpedo's burst of three | he runs 90 px at Augie; Augie cuts hurt and idle three times | he stays and kicks 10 px; Augie holds hurt 800 ms, knock builds to 33 px and 6.1° | |
| Regular's lunge (Mugger, Goon, Ragpicker, Debtor) | 90 px | 93-96 px | 95-96 px |
| The Peacoat's and the Ragman's reach | 90 px | 65 px | 65 px |
| A rat's bite | 54 px | 69 px | |
| Stage punch on a heavy blow | none | 3 px, 1 frame | 6 px |

## Frames

| File | What it shows |
|---|---|
| `idle-energy.jpg` | Which pixels change over 6 s at rest, start, light and lively, top to bottom. |
| `mugger-swing.jpg` | The Mugger's swing on Augie, start, light and lively, at the same clock times. |
| `burst-on-augie.jpg` | Augie under the Peacoat's two swings: start, light and lively. At the start the number shows on his idle. |
| `jab.jpg` | Augie's Jab on the Mugger: start, light and lively. Note the standing at the target. |
| `ragman-blow.jpg` | The Ragman's blow: the longer wind-up at light and lively, and contact on the number. |
| `gun-burst.jpg` | The Torpedo's burst: running at Augie (start) against firing from his place (light). |
| `hale-raise.jpg` | Hale holds his raised painting 600 ms, and the blow lands on it. |
| `wave-in.jpg` | The wave-in collapse: start (top) and light (bottom) at the same clock times. |
