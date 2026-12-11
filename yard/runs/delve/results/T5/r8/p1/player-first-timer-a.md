# T5 r8 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Game: delve (The King Below), Hard, played through
`pnpm play:session` in the gameplay lane at 6b5a9ac8d. I played every turn myself. Model runs started: none.

The lane at this head still deals the old starter: Drive Home, the Cairn, Read the Grain and Swing Through are in the
first deck. LN109's starter of plain hits and guards is not built here, so every number below is for the starter as
it ships.

## What was played

| Run | Seed (dev index) | Road | End | Log lines | Fights |
|---|---|---|---|---|---|
| 1 | 1005743 (820) | the cairn road, as the screen points | **won**, Act 3 day 6, HP 60 of 70 | 83 | 18 |
| 2 | 1005750 (821) | the mason's, then the smith's after Temper was offered at the Ice Cave | lost to the Mason, Act 2 day 6, turn 5 | 71 | 11 |

Both logs replay clean. The session folders, the raw screens (`run1.out.txt`, `run2.out.txt`), every forecast I
asked for, and the counting scripts (`count.py`, `forks_sum.py`) are in my scratch folder,
`yard-trunk-lanes/delve/scratch/T5/r8/p1/player-first-timer-a/`. My notes are in
`run/notes/T5-r8p1-player-first-timer-a.md` and give a line for each fight and each turn that mattered, with the
reason. Below, `R1[N]` and `R2[N]` are the driver's `[N]` line numbers.

## The front page

`game.json` names no wiki, so I built the pack's wiki into scratch (`pnpm wiki:build --game delve`). Its index holds
the title, the hook and links. "How this game differs" has two empty headings, and the index calls it "the 0 things
that are not". Everything I learned came from the text screens and the forecast the screen offers. The build fails two
of its checks: the manual names The King, who is met only after Act 1, and "no longer" appears in rule 21, the manual
and `rules/course.html`. Both failures are the same as last round's.

## Mechanic actions used, and how often

These were counted from the event lines (`count.py`). Damage counts overkill. Ore-hits from Struck Lode are counted
under the card that dug, and wall hits under the Fold are counted under "Drystone Wall".

| | Run 1 | Run 2 |
|---|---|---|
| Works / fights / mean Works a won fight | 42 / 18 / 2.33 | 43 / 11 / 3.45 |
| Fights won on the first Work | 3 (Watch on the Shelf, the Shield-bearer, A Mender at the Wall) | 1 (The Shell-Beast) |
| Digs / ore dug | 11 / 51 | 8 / 31 |
| "The dark heard you" / told arrivals that never came / arrivals that came from noise | 12 / 17 / 4 | 12 / 9 / 8 |
| Second fires (Swing Through) | 27 | 10 |
| Rings (a standing card's 1 noise) | 12 | 27 |
| Wall mends / walls broken / Topples | 9 / 4 / 0 | 32 / 4 / 1 |
| Raises at the forge | 12 | 9 |
| Health lost | 151 over 18 fights | 175 over 11 fights |

Cards laid in run 1: Cairn 38, Drive Home 29, Swing Through 24, Pick 11, Drystone Wall 9, Chisel 9, Read the Grain 9,
Mattock 6, Set a Prop 4, Light the Room 3, Temper 3, Lampstone 1. Cards laid in run 2: Chisel 14, Drystone Wall 13,
Pick 12, Drive Home 10, Swing Through 10, Mattock 10, Cairn 9, Temper 6, Sledge 4, Read the Grain 3, Struck Lode 2,
Raise the Fold 1, Topple 1.

Damage by source. Run 1: Drive Home 7,250 of 7,968 (91.0%), Chisel 3.2%, Pick 3.0%, Mattock 1.6%, Light the Room
1.3%. Run 2: Mattock 27.0%, Sledge 21.1%, Chisel 18.4%, Struck Lode 10.3%, Drive Home 8.9%, Pick 6.3%, walls 4.9%,
Topple 2.2%, Raise the Fold 0.8%.

## Surprises: what I expected, and what the rules gave

1. "The last of them are in: beat the 2 standing to win the fight." was printed beside "A Starving Wolf (16 health)
   is coming." (R1[2]). At R1[35] the screen said "Clear the room and the fight is won" with two eels told as coming.
   The told arrivals never came.
2. A Pick laid on the face after the killing card does nothing: "The fight is over, so the card to the right does
   not fire." (forecast before R1[3]). The face is last, so a dig on the winning Work never happens.
3. Digger 2 was "intent hidden", but its move list said "Strike (next), Two Blows, Stand Firm over and over" (R1[12]).
   From the second turn on, the list says "which is next is not seen" (R1[71]).
4. "You heal 10, to 70." (R1[13]). Every won fight heals, and no screen said so before it happened.
5. Pick (stone) reads "digs 2 ore". Laid behind two Cairns it gave "Pick fires 2 tiers up, at lake-iron. Pick digs 4
   ore from the seam. The dark heard you." (R1[30]), and a 21-health wolf woke. A card's text prints its own tier's
   numbers, never the numbers it will fire at. This is open ask T7-dig-words.
6. A Lampstone standing beside the course reached an arriving wolf: "Starving Wolf 2 shies from the light and loses
   its next move." The screen then showed "intends Hesitate" (R1[29]).
7. The ladder does not stop at roots-metal: "Drive Home fires 3 tiers up, at roots-metal +1", for 136 (forecast at
   R1[31]). Later Chisel reached roots-metal +9 under Temper (R2[61]).
8. "Forge Drive Home #17 to bluesilver (4 lake-iron ore)" (R1[42]). Lake-iron ore also raises a stone card.
9. Swing Through laid before a standing Light the Room fired the light twice: "Block 6: Light the Room fires again
   ... rings: 1 noise" (forecast before R1[62]). That turn I had meant the Swing for Drive Home.
10. "The lamp-thief's sack: ... its stolen light shows every foe in the King's fight." (R1[67]). An ordinary Act 3
    fight paid out part of the kit for the last fight.
11. The Mender's Hammer broke a roots-metal wall on turn 1: "Drystone Wall on block 2 takes 38: a battering hit of 19
    strikes a wall twice as hard." I took 18 (R1[71]).
12. The King spent two turns doing nothing: "Blow does nothing now: you have the shield ..." (R1[80]) and "Call Up His
    Folk does nothing now: you have the horn ..." (R1[81]). He fell on turn 2 having dealt 0.
13. The King fell and the fight went on: a King's Folk (122) that noise had told was fought on turn 3 (R1[82]-R1[83]).
14. A card cannot be laid over a standing thing while any block is free: "rejected by the game: Drystone Wall stands
    on block 3" (the refused command before R2[23]). The screen offers laying over only once the course is full (R2[22]).
15. Temper does nothing for stone tools: "Chisel fires 2 tiers up, at lake-iron" came from a Cairn and Read the Grain,
    with Temper standing (R2[29]). The words "when one of them is bluesilver or better" mean the tools laid in that
    Work, which I learned only from forecasts (R1[72], R2[61]).
16. "Something comes in out of the dark, heavier for all the noise." In one fight the arrivals came at 65, 50, 80 and
    95 health, and a 110 was told (R2[37]-R2[44], 9 Works).
17. '"Coil: gains 10 Guard and 2 Rise" does nothing now: it will not live to act' (R2[42]). This is useful: it tells
    the player that the standing Struck Lode will finish that foe.
18. The forge raised three cards in one visit (R2[45]-R2[47]). This is open ask T7-forge-one-piece.

## Turns where one choice was plainly the only one

- The first Work of both runs was the same Work, Cairn, Wall, Drive Home, Pick (R1[1], R2[1]). The second Work was
  also the same in both runs: Swing Through and Chisel to kill the hidden wolf behind.
- A single Drive Home Work won the fight: R1[8], R1[19], R1[24], R1[47], R1[51], R1[56], R1[59], R1[76], R1[79],
  R1[82].
- R2[9]: Cairn and Drive Home were the only kill. R2[44]: a Work laying no card won, because Struck Lode's fire
  finished the eel.
- R2[71]: no line survived, because the Spear for 17 twice reaches past walls and I had 24 health.
- Day pages with one choice: R1 after [14], [21], [48], [54], [74], [77]; R2 after [18], [26], [58], [62].

## Rules I read twice

- Temper: "one of them is bluesilver or better", and "In the Work you lay it, only the ones to its right are lifted,
  and one step less". I learned these from forecasts.
- Raise the Fold, with its eight clauses. What a wall "hits" was clear only from the forecast.
- Struck Lode: "every ore dug from the seam also hits every foe for 3". In the forecast before R2[36], a 6-ore dig
  gave 18 to each eel.
- Noise: "Noise: 1 of 3" after a 4-ore dig that "the dark heard". The rest carries over.
- Laying over: the screen tells you it is allowed only when the course is full.
- The forge's prices of "3 bluesilver or 4 lake-iron or 6 roots-metal", and which tier each kind of ore raises to.

## The forks: the job, my play, and the routes each arm leaves

The job is `jobs/T5/r8/p0` (summary in scratch `forks_sum.txt`). I read it before I played.

| Fork | Job, r8 | My play favours | Turns, and the routes each arm leaves |
|---|---|---|---|
| fell-turn (closed) | as decided: (a) 51.3%, (b) 1.8%. fell-five-blocks: (a) 67.6%, (b) 1.6%. first-hand-one/none: 53.1%/53.2%. flat-wall-keeps: 40.6% | **as decided, four blocks** | At four blocks every meadow Work forced kill or dig, because the face is last (R1[3], R2[3]). Both runs opened with the same Work, so the first minute's order is the starter's, not the player's. Five blocks would add a stander for the cairn road and give the tools room. LN43 keeps Act 1 as the owner approved it. |
| fell-light (closed) | as decided: the light beats "never laid" by 0.10 and a Brace by 4.28 health. lamp-keeps-its-block: 0.38 / 4.56. lit-takes-a-tier: -0.43 / 1.70 | **as decided, lamp-free** | R1[28]-R1[29]: a Lampstone laid on block 4 left its block, and the next Work used that block for a Cairn and Drive Home. From beside the course it still made an arriving wolf lose its move. If it kept its block, the Tor's turn 2 would have had one block fewer. |
| spike-bill (open) | as decided: the Fold's bill 15.15, Temper -0.25, Light the Room -2.65, Lode -1.65. ring-and-a-half: the Fold 41 with acts cleared 0.10 against the Pick's 0.85 | keep **open**; as decided over ring-and-a-half | The bill landed in Acts 2 and 3, beyond the Fell's population. Struck Lode and Temper rang 2 a Work and arrivals grew from 65 to 110 (R2[36]-R2[44]). In the Mason fight they brought eels of 65 and 80 (R2[67], R2[70]). Light the Room's ring woke a 65-health eel (R1[35]). In Act 3 the told arrivals grew from 94 to 207 (R1[71]). Ring-and-a-half breaks the Fold's acts, and the Fell cannot show Temper's or the Lode's bill. |
| walls (closed) | as decided: a wall stands in 43.2% of turns against 37.6%; the mason's fights last 3.78 turns against 3.70 | **as decided** | Walls stood in most turns of both runs. Brace was never worth a pick. |
| won-fight (closed) | 11.4% of dig turns win the fight; 0.046 health to arrivals for each ore | **as decided** | No dig ever happened on a winning Work (surprise 2). 26 told arrivals never came, because a won fight cancels them. |
| seam-pay (closed) | part 11.1%, whole 17.6%, none 71.3% | **as decided** | Mattocks took seams whole (R1[7], R2[36], R2[50]). A lone Pick took part (R2[8]). |
| course-length (closed) | Salt: budget 3.7%, order 44.4%. Hall: 2.2%, 66.3%. Both are better than four-four-five (4.8%/29.2%, 3.0%/51.8%) | **as decided** | Act 3's six blocks, and Set a Prop's eight, held three Cairns and two Drive Homes (R1[62]). A shorter course is the arm that would hold Drive Home back, and it is worse on its own measures. |
| draw (closed) | the blocks bind in 76%, 71% and 75% of turns, the hand never short. A fixed five binds in 69%, 46% and 35% | **as decided** | Hands of 7 to 10 cards met 1 to 5 free blocks in every turn I played. |
| dig-price (closed) | as decided: the best policy takes 78% of the Fell's ore and 12.5% of the Salt's | **as decided** | I dug when the fight was quiet (R1[7], R1[23], R2[36]) and refused when the kill was on (R1[12], R1[13]). Eight roots-metal ore took a Drive Home to 48/96/168/264 (R1[68]). |
| mason-blow (new) | as decided: the mason wins 0.970, its lead (c) 0.160, (b) 0.492. strike-base: 0.890 / 0.080. strike-none: 0.745 / -0.065. fold-squares: 0.970 / 0.160. topple-fold: 0.985 / 0.175 | **no arm, from play** | I drafted two walls, not four, and the Fold with one or two walls hit 24 and 46 a Work (R2[67]-R2[68]). Topple hit 53 (R2[69]). The full-course stall that (b) counts was mine at the Ice Cave: two walls, a Cairn and a frozen face, with no card laid (R2[22]). The job grants the mason its walls after fights 3 and 6. Real rewards offered stone walls only twice, and I skipped both, so my run cannot test (a) or (c). |
| temper-step (new) | as decided: the smith wins 0.930; bosses fall on the first Work 4.5%, 10.5% and 7.5%. whole: 0.985 with 44/33/33%. waits: 0.555 and never. two-a-step: 0.820. bar-by-place: 0.520 | **as decided** | In Temper's own Work, two tools to its right fired 3 tiers up and killed a 100-health Shell-Beast on the first Work (R2[57]) but not the 248-health serpent (R2[60]). With Temper standing, two tools gave 94 and 230 (R2[61]). The run died when Temper went undrawn in the Mason fight (R2[66]-R2[71]). Whole would make that first Work kill bosses often, and waits would make it never: as decided is the rare kill LN74 allows. |
| light-room (new) | as decided: it lowers runs won for every road: the cairn road by 13 points, the mason by 6.5, the smith by 21.5. It sits in hand while no block is free in 58% to 78% of the Works after it. Its share of the damage is 3% to 4% | the direction is **unmet** | In my run 1 it was laid in three fights and dealt 105 (1.3%). It rang every Work. It sat in the middle of the row and caught a Swing Through (surprise 9). Its light was worth something only in the Old Country (R1[61]), where the lamp-thief's sack and a Lampstone do the same job. |

Routes across the arms. The cairn road won run 1 with Drive Home at 91% of the damage, the job's own cairn road reads
88.7%, and no fork's arm touches it. On my seeds the smith is a real second route, but its damage comes from one rare
that has to be drawn and laid. The mason needs three or four walls, and the rewards offer stone walls as commons that
a first-timer skips.

Promises the plan made that play broke: "A Lampstone keeps its block only for the Work it is laid" holds. "Noise bills
at a later turn's start" holds, but the screen's "the last of them are in" contradicts it (surprise 1). The tiers
line is now true for Light the Room, Temper and Struck Lode, and it was fixed since round 6.

## Findings (worst first)

None has a regression test: this seat changes no code. Each fix needs its own test.

- **F1 (4). Drive Home carries the cairn road and the starter.** It dealt 91.0% of run 1's damage. With three
  Cairns it hit 238 to 308, and with four Cairns 704. The Mason fell on turn 2 (136 three times, R1[59]) and the King
  on turn 2 (704, R1[82]). Act 2's and Act 3's elites fell on Work 2 and Work 1 (R1[51], R1[76]). The starter holds
  both Drive Home and the Cairn it counts, so the first Work is the same in every run. This is `bold.far-stronger`'s
  case (LN70, LN109).
- **F2 (3). Light the Room is still a dud** (LN78, LN79, LN87, LN88). It holds a block for the fight and rings 1 noise
  a Work, in exchange for 5, 10 and 15 to every foe that its tier never raises. My theory of why: fights end in 2.3
  Works (run 1's mean), so the ramp never reaches the numbers a Cairn or a Swing Through in that block pays. Its light
  duplicates the Lampstone, which frees its block after one Work. Its noise feeds the arrivals that make fights long.
  Measured support: 105 damage over three fights (R1), and the job's (a) is below none for all three roads. Kept-block
  behaviour: it kept its block in every fight as its words say. I saw no case of it failing to leave.
- **F3 (3). The King idles** (LN74, LN54). Both of his first moves "do nothing now" with the kit, and every Act 3
  fight paid out a kit piece (the sack, the bucket, the shield, the horn: R1[67], R1[72], R1[76], R1[79]). He dealt 0.
- **F4 (2). Noise snowballs in long fights.** Standing cards that ring (Struck Lode, Temper, the Fold, Light the Room)
  add 2 to 3 noise a Work, and each heard noise sends a larger arrival: 65, 80, 95, 110 (R2[36]-R2[44]), and in Act 3
  94 to 207 (R1[71]). The fights did end, but a boss fight took two extra eels (R2[67], R2[70]). This is spike-bill's
  evidence, and LN55's risk.
- **F5 (2). The screen says "the last of them are in" while it shows told arrivals** (R1[2], R1[35]). It also shows
  "Exhausted: 4" for things standing (the screen after R1[18]) and "intends Hesitate" (R1[29]). These wait on delve stating `coming`,
  `standing` and `hesitates` (LN38, LN40).
- **F6 (2). A card's text shows its base tier's numbers.** The stone Pick's "digs 2" dug 4 and woke a wolf (R1[30]).
  This is ask T7-dig-words.
- **F7 (2). The fight goes on after the King falls** (R1[82]-R1[83]). Carried from round 6.
- **F8 (2). The first game's board shows through**, and gold has no use. It shows leads, "Open until day N", "Cold:
  vanishes" and ten one-choice day pages. Gold was 569 unspent at the end of run 1 (LN28, LN46).
- **F9 (2). The front page is empty, and the wiki build fails two checks** (above). This is W1's.
- **F10 (1). Laying over is refused while a block is free, and the screen does not say so until the course is full**
  (the refused command before R2[23]).
- **F11 (1). The forge raises several cards a visit** (R2[45]-R2[47]). This is ask T7-forge-one-piece.

## What felt strong, what felt flat

Strong:
- Temper with two bluesilver tools: Chisel then Mattock for 94 and 230 (R2[61]), and Chisel then Sledge clearing a
  room (R2[65]). It is an arranged break: the tools must be forged and laid together.
- Struck Lode with a dig: a 6-ore dig hit every eel for 18 (R2[36]), and the fight paid 14 lake-iron ore.
- Swing Through, Swing Through, Chisel, Drive Home: the Chisel fired three times and lifted Drive Home four tiers for
  108 (R1[40]).
- The forecast, which made every Work a checkable puzzle.

Flat:
- The same first Work every run.
- Overkill. Hits of 238 to 704 on foes with 38 to 413 health. Once three Cairns stand, nothing else on the course
  matters.
- The King's fight.
- A mason deck with two walls: a full course, no damage, and a Work with no card laid (R2[22]).

## Carried from round 6, dropped, and why

- Carried: round 6's F3 (the fight after the boss), F4 (the King's moves do nothing), F6 (the first game's board,
  gold), F7 (the screen's arrival, Exhausted and Hesitate words) and F8 (the wiki). Each is seen again here with new
  line numbers.
- Dropped: round 6's F5, the tiers line. It now names Light the Room, Temper and Struck Lode as exceptions. Also
  dropped is "Drive Home counts every standing thing": it counts only Cairns now, which is LN44's "a kind of card".
  Round 6's F2 shrinks: hidden first turns in Act 3 cost me 38 (Lamp-eaters 20, the Menders' Yard 18) against round
  6's 80. Walls stop hidden hits, and the move list shows a foe's first move.
- Changed: F1 keeps its finding, but its cause moved from "any standing thing" to "the starter holds the scaler and
  its partner", which is LN109's reading.

## Done and open

Done: two whole runs on Hard. Run 1, the cairn road, was won with Drive Home at 91% of the damage. Run 2, the mason's
road and then the smith's, was lost to the Mason on turn 5. I read every fork against the job and my turns, and
listed eleven findings.

Open: Drive Home far stronger on the starter as built (F1), and Light the Room a dud (F2). Both are T5's by LN102 and
LN109. Everything else is placed at another stage and is listed in this result's `left`.
