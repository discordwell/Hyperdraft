# T5 r1 p1: player-model-d (a model player with the engine's tools, playing to win)

Two whole runs on Hard through `pnpm play:session`, built arms, dev seeds. Logs, run reports (both pass
`play:session check`) and working files are in this seat's scratch folder,
`yard-trunk-lanes/only-skating/scratch/T5/r1/p1/player-model-d/` (`run1/`, `run2/`). Notes:
`run/notes/T5-r1p1-player-model-d.md`.

| Run | Seed (dev index) | How I played | Result |
|---|---|---|---|
| 1 | 1002313 (330) | To win: drafted spin (Kick Turn, Wind Up, Borrowed Air, then 540s), took gifts early in Acts 2 and 3 | **Won** all three acts at 70/70. 21 fights, 2.4 turns a fight on average, 4 won on turn 1 |
| 2 | 1002320 (331) | To win **with no spin card** (refused six spin offers), to test LN347: the Long Line (grinds, Pop Out, Hold), then flips (Roll Away, Heelflip) | **Lost** on Act 2's row 7. 12 fights, 4.0 turns a fight; Act 1's boss beaten on turn 6 at 35/70 |

## What the play says, in short

1. **The 720 is the run.** In run 1 every fight from Act 2 on ended in one to four turns, 13 landings spun four or more
   half turns (720 ten times, 900 twice, 1080 once), and the three bosses took 9, 17 and 0 health. The other routes
   do not get there: run 2's best landing was 85, its usual one 15 to 35, against Act 2 fights of about 90 health
   that mend, grab and add debts. My theory for LN347, tested by run 2: **the multiplier is a cliff** (x1.75 at three
   half turns, x4 at four), and **540 plus any one half turn (Kick Turn, Wind Up) reaches it from two cards in one
   hand**. Nothing outside spin multiplies by more than Pressure Flip's half again.
2. **A 720 makes every debt free, so taking every gift early is right for a spin deck** (LN324's order breaks).
   Run 1 opened 9 debts and let 8 go by 720s. Nerve and Grip taken together (line 128-129) were both let go by
   line 147, two fights later. Air and Luck likewise (207-208, let go by 228 and 242). The one debt that cost me
   was a gift taken at the **last Rest before a boss** (Luck, line 182): its Bailiff came in on the boss's first
   turn, Luck was off while he stood, I was Winded, and the Cook's grab meant I had to beat the Bailiff that turn
   (line 187), which took the gift.
3. **The weighing (`weigh.ts`) takes gifts exactly where they are worst.** At Act 1's last Rest it listed Grip and Air
   before Walk on (line 102), and at Act 2's last Rest Luck (line 181). Its `p` is 0.6 for any deck with five half
   turns, a step on the deck's total, not on the chance a hand holds four: my 19-card deck at line 102 holds a
   one-turn 720 in 8.4% of five-card hands and 0.6% without Borrowed Air (exact count over every hand). At the
   last Rest `before` is 0, yet `worth` still counts `p x (boss + later acts)` in full, while the Bailiff's cost is
   1.2 hits. For a deck under five half turns `p` is 0.05 and it refuses nearly everything (LN373). So the weighing
   is all-or-nothing by a deck count, and blind to timing.
4. **Riding is rare because a plain ride deals nothing more** (LN350). A line ridden one turn lands exactly what two
   landings would, and pays +2 a hit and the bail risk. I rode on 10 of 100 turn ends across both runs, every time
   for one of three reasons: the foe's turn had no hit (Door Shields, Plate Wall, the Captain's idle turn, the
   Oathless's pen, the Teeming's summoning), to strip a foe's Block (it goes when the foe acts, core rule 52), or to
   keep spin with Air. No bail happened in either run; Hold kept the line twice.

## Mechanic actions used (both runs)

| Action | Run 1 | Run 2 |
|---|---|---|
| Landings | 45 | 44 |
| Rides | 5 | 5 (Hold kept the line 2 times) |
| Bails | 0 | 0 |
| Landings at 4+ half turns | 13 | 0 |
| Debts opened / let go by a 720 | 9 / 8 | 1 / 0 |
| Turns Winded | 5 | 6 |
| Gifts shown / taken | 11 / 5 (Nerve, Grip, Luck, Air, Luck) | 3 / 0 |
| Pressure Flip rattles | 10 | 13 |
| Scout the Spot / Wind Up played | 6 / 10 | 0 / 0 |
| Pop Out / Roll Away / Hang On played | 0 | 4 / 2 / 0 |

## Surprises (quoted)

- Run 1 line 116: "A 720. The dark gods let a debt go: "yeah, consequences are for other people." Bailiff flees." The
  owner's line lands well, and Borrowed Air's own debt is the one its 720 lets go.
- Run 1 line 138: "Lands for 67 (line 15 x4.5, a 720)", then "Spun 900". Line 257: "a 720" for a 1080.
- Run 1 line 138: "Owing Skater 1 is hit for 67 and it takes 67" when it had 5 health.
- Run 1 line 174: "Crawler 2 is defeated. Gorged Crawler is hit for 13". The rest goes to the leftmost foe, not
  the one to the right of the target. Run 2 line 195: the same with a Greedygut on the left, so a swarm beside a
  brute cannot be chained.
- Run 1 line 228: "Lands for 472 (line 63 x4, a 720)". The x1.25 of Air and the x1.5 of Rattled are in the number
  and not in the words.
- Run 2 line 136: "intends Take a Bite: 10 damage and mends 0" at full health; at line 139 "Greedygut mends 6".
- Run 2 line 26 and line 212: "Loot: 1 coin taken" prints before the hit that took it. At line 212 it sits under
  "Front Trooper 1 hits for 8: 8 into Block, and you take nothing".
- Run 1 line 154: Scout the Spot "You draw Late Flip": no three shown, no choice. Line 191: it took a second 540 into a
  hand that already held one and 3 energy. `cardop.ts` takes the rarest, which the card's words do not say.
- Run 1 line 24: with two Sisters, only the first foe's intent says "(counts its Ridden +2 by then)". The second
  shows the bare 3 while Incoming counts both.
- Both runs: "ACT TWO: NO MAN'S LAND." and straight into a fight. No closing or opening scene at either seam
  (content `opening: null`; `content.act-seams` is a gate).
- Run 1 line 180: the story still names "Gristle the Cook" (LN282 renames him; T7's row).

## Turns with one plain choice

- Both runs opened on the same two Sisters of the Stair, and in run 1 three of the first four fights were that pair.
  Their turn 2 is always Door Shields: land everything and spill, the only play.
- The Unbending Captain (run 1 lines 68-81): Plate Wall, Hammer, idle. Ride over the wall turn and the idle turn and
  land on the turns between. He took 9 health; the lab reads him idle on 71% of turns.
- Every rest before a boss (rows 9): two or three Rests side by side with the same offer behind each; the stop is
  not a choice.
- From Act 2 on in run 1, most turns: if 540 plus a half turn is in hand, play them and land. The choice was only
  which foe takes the 720.

## Rules I read twice

- "If that foe falls, what is left goes on to the next foe standing, left to right." I read "next" as the next one
  to the target's right. It is the leftmost standing (run 1 line 174).
- When a foe's Block goes. The screen never says. I read it in core (`enemy-turn.ts`, rule 52: removed when it acts),
  and it is what makes riding over a shield turn pay.
- Borrowed Air in a boss fight: "a debt opened in a boss fight brings its Bailiff in as it is opened" is on the
  mechanic page, not on the card. I learned it at run 1 line 112.

## The forks: the arm my play favours

| Fork | My play favours | The turns that show it |
|---|---|---|
| step-720 | **curve**, read on the job's measure | The cliff from x1.75 to x4 made 540 plus one half turn the play of every hand that held it (run 1 lines 123, 136, 145, 160, 175, 188, 202, 233, 239). Under the curve a 720 is x3 and three half turns x2.31, so 540 alone pays and the jump is smaller. It does not mend LN347 alone. |
| unwind | no evidence; built arm | 12 of 13 720s were turned inside one turn. One came on a ridden line, kept whole by Air (line 225-228). |
| letoff-when | **standing** | Under `owes`, every gift I took in a spin deck was let go within two fights (lines 128-147, 207-242). That makes taking everything early the best way to play for that deck, against LN324. Under `standing` a 720 frees a debt only while its Bailiff stands: at a boss or after a bail, where the cost is real. |
| gift-size | no direct evidence | Small gifts were still worth taking for the spin deck, because they were free. With Cracked Deck each gift added 1 to every trick (x4 inside a 720). |
| breath | **winded** (built) | Breath changed what I did. I beat Luck's Bailiff rather than wait for a 720 (line 187), and blocked fully at the Larder to keep my breath (run 2 line 166). In run 2 one debt I could not let go cost a card on 6 turns. |
| ride-pays | **energy**, to try | All 10 rides were free or Block-stripping rides. Nothing made a risky ride worth it, which is the LN350 reading (above). |
| hold-reader | no evidence | Took Hang On in run 2 (line 164) and never had a line that held a hit while it was in hand. Grabs and the rope kept me from riding. |
| quick-line | no evidence | Roll Away played twice (run 2 lines 161, 205), 15 a play with two flips. |
| draw-grows | **flat** (built) | Run 1's deck grew to 29 and stayed strong (Luck, Scouts, Wind Up+). Growth was never the problem. |
| scout-twice | **all** (built) | Two Scouts in one turn (run 1 lines 251-252): the first gave one card, the second three (Brace, Kick Turn, 540), more than twice the first (L26). |
| offer | **weighed** stays a choice, but its weighing needs timing | I refused 6 of 11 gifts shown in run 1 and all 3 in run 2. So refusing stayed live for a judging player (LN321-LN323). The weighing and I differed on 4 of 11, each time on timing (finding 3). Unasked (LN318) would have handed run 1's spin deck free power. |

## What felt strong, what felt flat

- **Strong:** 540 plus Kick Turn or Wind Up (two cards, a 720). Pressure Flip: half again for 1 energy, the best card
  in both runs. Air with a ridden 540. Cracked Deck once four gifts are held. Ask Them in a spin deck: two energy and
  two cards, and its debt goes with the next 720.
- **Flat:** Frontside 180 is Kick Turn without its 3 Block at the same cost and rarity: dominated. Patchwork Deck
  needs all four kinds in one landing and was offered twice with nothing to feed it. Everybody Falls was offered
  six times in run 1, both boss rewards among them, to a player who never bails. Hang On never had a held hit to read.
- **Pool:** in run 1, 540 and Everybody Falls were each offered six times. Both Act 1 and Act 2 boss rewards in run 1
  were the same three rares (540, Everybody Falls, Ask Them). Act 1's stash gave the same two parts in both runs
  (Shrine Nose, Slate Grip Tape). See LN332/LN340.
- **Hard fights:** the Unbending Captain was cheaper than the Sisters (9 health; he idles a third of his turns), and
  the Oathless Knight (150) died on turn 2 to a ridden 720 with no damage taken.

## Parties that changed how I ended a turn (LN352)

- Changed it: Sisters (Door Shields: land all and spill), the Unbending (ride the wall and idle turns), Greedygut
  (a grab: land only on him, no ride), Owing Skaters (land on each or take a debt), Attendants (the rope shuts off
  grinds, the polish punishes a ride), the Teeming (summon turns are free rides; the spill goes left), the Cook (his
  grab forced the Bailiff decision), the Oathless (the pen turn is a free ride).
- Did not: Troopers and Sergeants, the Licensed, the Forewarned, the Mummers. I met them only as targets for a
  landing; the Licensed's fee and the Forewarned's hidden move only touch a ride, and I never rode in front of them.
- The text map names each fight but shows neither its party nor its spot before it is chosen. The spot's shape
  (bowls and ramps for spin) mattered to a spin deck and appeared only once the fight began (LN361's marks).

## The job's readings, beside my play

- The census reads Borrowed Air (-3.78) and Ask Them (-4.12) as duds for the strongest player. My theory for both:
  the census arm adds one card to the starter and none after, so the deck never holds four half turns. Borrowed
  Air's two half turns never make a 720, so its debt is never let go, and the debt costs a Bailiff and breath with no
  gift behind it. In a spin deck both are among the strongest cards (run 1 lines 112-116, 211-216, 253-257). They
  are route cards whose pay lives entirely behind the 720. This is the dud census's own LN81 case: the measure must
  count what the card buys with spin partners before it calls the card a dud.
- The growth reading (the table drafter wins 44.5%, none 0%) matches run 1. The census starter wins 0 of 200.
- The boss reading flags the Unbending as idle; run 1 met it so (lines 68-81).

## Done, and open

Done: two whole runs (one won with the 720 route, one lost without spin), both logged and their run reports
checked; every fork given an arm or "no evidence" with its turns; the findings below, each with the run line that
shows it.

Open, worst first:
1. The 720 route cruises from Act 2 on (LN296), and no other route won (LN347). Run 2 is one run, not a measure.
2. The weighing's `p` is a step on the deck's half turns and ignores where the offer stands. It takes gifts at the
   last Rest before a boss and refuses them early in an act.
3. Under `letoff-when: owes` a spin deck takes every gift at no cost (LN324, LN348).
4. Display: the landing preview says "a 720" for 900 and 1080 and leaves out Air and Rattled. The mend intent reads
   at the screen's moment. The loot line prints before its own hit. Only the first foe's intent counts its
   Ridden. The spill target is not previewed. An overkilled foe "takes" the whole line.
5. Scout the Spot picks by rarity and hides the other two.
6. No scene at either act seam.
7. Frontside 180 is dominated by Kick Turn; the rare pool repeats.

Not done: no run on another fork's arm (`--arm`); my fork reads are from built-arm play.
