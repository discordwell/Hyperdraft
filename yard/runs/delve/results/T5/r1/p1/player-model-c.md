# T5 r1 p1: player-model-c

Seat: a model player with the engine's tools, playing to win. One run of the draft pack on Hard, dev seed 1002103
(dev pool index 300), through `pnpm play:session` in the gameplay lane. I read the module's source and the mechanic
document to plan turns. I changed no code.

- The run folder: `run/notes/T5-r1p1-player-model-c/run-1002103/` (the log replays with every hash checked).
- The turn-by-turn log, with what I did and why: `run/notes/T5-r1p1-player-model-c/play-log.md`.
- Line numbers below are the driver's `[N]`.

## Result

The run is not finished. I cleared Act 1 and Act 2 and won the first two fights of Act 3. It stopped at Act 3 day 3
with 31 health, for this seat's budget. Unplayed: The Heat-Hungry, the Cage-Tender midpoint, Two Cage-Tenders (the
elite) and Aldous Stowe.

| Act | Fights | Health lost (before the heal) | Lowest health |
|---|---|---|---|
| The Fell | 6 of 6 offered, boss T9 | 1, 0, 0, 9, 25, 49 | 8 (the Great Tor, [37]) |
| The Salt | 6 of 6 offered, boss T10 | 0, 3, 0, 15, 22, 38 | 19 (Maren, [79]) |
| The Noon Hall | 2 | 18, 35 | 19 ([94]) |

## The job's numbers, read before play

I read `jobs/T5/r1/p0` (26 chunks) before playing. The numbers are in my notes. Two of them shaped how I played:

- fell-turn: no arm reaches LN23's lines. Order beats random by 13.4% to 16.3% (the line is 44.8%). The budget turn is
  24.6% to 41.5% (the line is under 8%).
- dig-price: in the Salt every policy clears the same 0.2125 of acts with the same mean end health (4.7125). That
  suggests a Salt fight that ends every run whatever the dig, not a property of ore. I did not trace it.

## Mechanic actions used, and how often

Counted over the log by script: 66 Works, of which 3 were empty.

| Laid | Times | Laid | Times |
|---|---|---|---|
| Swing Through | 32 | Drystone Wall (with re-lays) | 12 |
| Mattock | 30 | Hone | 11 |
| Pick | 22 | Raise the Fold | 8 |
| Brace | 18 | Muffle | 6 |
| Set a Prop | 17 (12 blocks gained) | Lampstone | 3 |
| Chisel | 16 | Sledge, Light the Room | 2 each |
| Read the Grain | 13 | | |

- 36 things built and 21 flat walls stood again.
- 47 spike rings.
- 8 loud digs and 7 quiet digs (behind Muffle).
- 9 arrivals came in, and 10 told arrivals never came.
- 9 forge raises: Mattock to bluesilver, then salt-iron, then roots-metal; Wall to bluesilver, then salt-iron; Fold to
  slate, then bluesilver; Pick #1 and Chisel to bluesilver.

The lines that carried the run:

- **Swing Through before a card.** Chisel fired twice gives the next card two tiers. Swing, Chisel, then Pick took
  the bluesilver Pick to roots-metal (24) at [37] and [45].
- **Swing Through before a digger on the face.** The first fire digs the seam out, and the second hits once the face is
  gone ([3], [15], [60]). Because the Work stops at the kill and the face is the last block, this is the only dig on a
  winning turn.
- **Hone, then a forged Drystone Wall, then Raise the Fold.** From the Salt on, this did most of the damage.

## Surprises (expected one thing, the rules gave another)

1. **[21] to [22]:** I set the Lampstone down expecting the wolf behind the front to shy. The screen after:
   "Starving Wolf 3: HP 16/16, Block 0; intends Bite 8". Noonman 2 died earlier in the same Work, so the wolf became the
   front foe, and "the front foe ... do[es] not" shy. The rule holds, but nothing on the screen warns that the front
   can change mid-Work.
2. **[29]:** "Muffle joins your deck." was followed at once by "A fight begins: The Great Tor." with 6 ore unspent. The
   same thing happened at [39] ("ACT TWO: THE SALT." straight into Salt-Eels, with 10 bluesilver ore) and at [74]. The
   forge shows only on a lead-board day, so ore from the midpoint and the boss waits until day 2 of the next act.
3. **[4]:** "Raise Hone #12 to slate". A reward card comes in at bare, one tier below the slate starter.
4. **[22] and [78]:** the screen says "Seam: 2 ore of bluesilver left; ... #2, #3 reach it" while "4 Lampstone" covers
   the face. `observe` builds `reach` without `faceOf`. "Noise: ... on the face" also shows when there is no face
   ([8], [27]).
5. **[23] and [68]:** "the act's midpoint lead must be followed on day 11" sits beside the lead's own line, "on day 5
   it must be followed".
6. **Days 2 to 5 of Act 1 and Act 2:** no elite lead was offered on Hard ([10], [16], [23], [46], [55], [61], [68]).
   The Ice Cave and the Sea Serpent never appeared. Act 3's elite appeared on day 2 ([91]). I did not trace why.
7. **[54], [67], [73]:** "Work an empty course", and the fight is won: "Road-Crawler 3 takes 40 ... Fight won on turn
   4". With the Fold engine up, laying nothing wins.
8. **[98]:** "Two Cage-Tenders (red pencil)", and "Hints: boot." on every lead. Both are the first game's words.
9. **[2]:** the pile line reads "Exhausted: 1" for a wall that stands on the course.

## Turns where one choice was plainly the only one

- [9], [22], [28], [38]: the Mattock behind the Hone was the kill. At [38] the hand was known a turn ahead, because
  the pile held exactly the Mattock.
- [54], [67], [73]: an empty Work. The engine's hit was lethal, so whatever I laid was moot.
- [79]: Swing, Brace, Brace was the only line that survived Spear 17x2 at 35 health. The two reach hits pass every
  wall.

## Rules I had to read twice

- **The Work's typed form.** The Actions list holds only one-card rows ("Work: Lampstone+ #10 on 1", blocks from 1).
  Any real turn has to be typed as `endTurn:9@0,6@1,...`, with card uids and blocks from 0. The screen line "Work:
  endTurn:<card>@<block>,... blocks counted from 0" says so, but `<card>` means the `#` number.
- **The Work stops at the kill** (`work.ts`'s header; not on any screen). With the face on the last block, this is the
  whole reason a dig and a kill cannot share a turn without a twice-fired digger.
- **Incoming counts the walls' mend this Work.** At [1] the wall stood at 2, and the screen read "Incoming: 8, 1
  after Block".
- **A digger that cannot reach the seam hits as written on the face.** At [40] a slate Pick on the Salt's face hit
  for 5.
- **A raise is paid in a higher metal when the lower runs short.** The screen read "Raise Pick #2 to bluesilver: 6
  salt-iron ore" ([55]).

## The forks, from my play

| Fork | Arm my play favours | Turns that show it |
|---|---|---|
| fell-turn | Five blocks, a first hand of two built things, and a flat wall that keeps its block (`fell-five-blocks` with the decided first hand and wall). The job's measure fails in every arm, so the owner's rule applies: the larger swing. | Every Fell fight opened on a build ([1], [7], [13], [19], [25], [30]), and none of my 26 Fell turns had nothing standing. The flat wall stood again 9 times on the Fell and took 8 to 16 each time ([2], [14], [15], [31] to [38]); under "leaves" it would have been gone after its first fall. On four blocks, the Hone and the wall left two blocks and the face, and no kill was possible ([20], [26]). The Prop's fifth block made the Tor's T8 line (34 damage, [37]). |
| fell-light | `lamp-free` | I laid a light on the Fell once ([21]), and it shied nothing. At [13], against three wolves, I kept it in hand: a block for the whole fight was too dear on four blocks. Walls answered the dark instead (unlit hits pass Guard, not walls). This matches the job: `lamp-free` is the only arm where the light lowers the health lost (−1.19 and −0.92). |
| spike-bill | No arm closes for all four spikes. For the Fold, the bill is not real in my play or in any arm of the job. | 47 rings and 9 arrivals. Not one arrival's hit reached Wren: walls took them, and the told ones at a fight's end never came ([73], [84], [97]). In Maren's fight five eels came in, levels 1 to 3, and only Maren's and the Watches' reach hurt me ([75] to [84]). `ring-and-a-half` is the largest bill where a bill exists (Temper 26.9, Lode 10.7). |
| walls | No separation from my play; as decided, weakly. | Under walls first, Guard mattered only against reach and the Fell's dark ([20], [78], [79], [81], [82]). The job's wall-fight shares are identical by deck in both arms. |
| won-fight | Its waiting alternative (a cleared room brings in what was told). | 3 digs on a winning turn, each through a twice-fired digger ([3], [15], [60]). 10 told arrivals never came because the room cleared, so a winning Work's noise never costs anything. |
| seam-pay | Neither arm gives a middle share. | Seams dug whole in 11 of 15 fights, in part once ([19], 2 of 4), and not at all in 3. `pays-whole` would have cost me 2 ore once. Muffle makes the dig free (7 quiet digs, [35], [43], [53], [60], [86], [94]), so a dig is nearly always right. |
| course-length | As decided (4, 5 and 6, with props to 8) | Engine turns need three built things plus three free blocks ([52], [53], [65], [66], [88], [89]). On 4-4-5, the Salt's 5 blocks with Hone, Wall and Fold would leave two. |
| draw | As decided | At 8 blocks with 4 built, I drew 10 for 4 free blocks. The hand never ran short, and the blocks bound on every turn. |
| dig-price | None of its arms, until Muffle has a price. | Ore taken by act: the Fell 22 of 24 (92%), the Salt 18 of 36 (50%), the Hall 16 of 16. The Salt's share was low only because the engine ended fights before I needed the blocks ([67], [73], [84]). |

## Strong and flat

- **Strong: the Fold engine.** Raise the Fold, a salt-iron Drystone Wall and a Hone make a turn that pops. The wall's
  mend has no top and it hits for what it mends: 16 at [42], 40 at [54], 64 at [84], with the wall at 348 health.
  Through Act 2 the Salt's foes reached Wren only by reach.
- **Strong: Swing Through as a tier doubler.** With Chisel to its right, Swing makes a twice-raised hit (Pick at
  roots-metal from bluesilver). This is the course's row going off, as the plan promised.
- **Flat: on the Fell.** Lampstone, Dazzle, Burst the Vein and Sledge at bare. Rewards arrive at bare, a tier below
  the starter.
- **Flat: Brace against reach.** In the Salt and the Hall, reach hits ignore walls. Two slate Braces (6 each, 18 at
  most with Swing) cannot answer Spear 17x2 or Stowe's Great Blow, which is reach 48 on Hard.

## Claims

- Measured (my log): every count, share, turn and quote above.
- Measured (the job's files): the fork numbers quoted from `jobs/T5/r1/p0`.
- Inferred: the elite-lead absence in Acts 1 and 2 is a defect, not an intended Hard rule. I saw it; I did not
  trace the chassis rule.
- Inferred: the `reach` list ignoring a covered face comes from `observe` in `mechanics/course/index.ts`, which filters
  on the tier only.
- Guess: with the Fold engine, Act 3's Stowe is winnable only with guard against his 48 reach, which this deck lacks.

## Done and open

- **Done:** one run on Hard through Act 2 and two Act 3 fights, 98 logged actions, a turn log, the action counts and
  the fork readings above.
- **Open:** the run is unfinished (Act 3 days 3 to 6). Stowe, the elite and the Heat-Hungry are unplayed, so nothing
  here speaks to Act 3's boss or to reach-heavy fights at depth. 8 roots-metal ore is unspent.
