# T5 probes, round 8: player-model-a

Seat: a model player with the engine's tools, playing to win. Game `delve`, the gameplay lane at `6b5a9ac8d` (clean;
I changed no code), Hard, through `pnpm play:session`. Tools: the text game, `session forecast` before most rows, the
pack's source for foe moves and rules, and two counters over my logs. Model runs started: 0.

My scratch folder holds both runs and the counters (`pnpm yard stage scratch T5 --game delve --round r8 --part p1
--seat player-model-a`): `run-1/`, `run-2/` (each `log.jsonl` replays with `pnpm play:session replay`), `count.py`,
`share.py`, `jobsum2.py`. Line numbers below are the log's `[N]`.

## What was played

The session opens on the bare starter (ten cards and a Rubble). It has no first-morning offer, so each road came from
rewards.

| Run | Seed (dev) | Line | Result |
|---|---|---|---|
| 1 | 1000021 | Drive Home forged six times, three Cairns, then Temper with four worked edges from the Great Tor's reward on. I took Light the Room and Struck Lode to read them. | **Won** at 63/70. 18 fights, 49 Works, mean 2.7 turns a fight. The King died on turn 3 and dealt 0. |
| 2 | 1000034 | The mason, limited on purpose: Drive Home never forged, no Cairn, Drive Home or Temper taken. Raise the Fold from the Great Tor's reward, one Drystone Wall, Topple, two Read the Grains. | **Won** at 18/70. 18 fights, 104 Works, mean 5.8 turns a fight. Lowest point 5 health in The Mason's fight [101]. |

## The job's numbers, read before play

From `run/jobs/T5/r8/p0` (146 chunks; the three whole-run forks are 200 dev seeds an arm). I summed them with
`jobsum2.py`.

| Fork | As decided | Other arms | Against the direction |
|---|---|---|---|
| fell-turn | (a) 51.3%, (b) 1.8%, free 3.0 | five blocks 67.6 / 1.6; first hand one 53.1 / 2.8; none 53.2 / 2.9; flat wall keeps 40.6 / 1.6; open 50.4 / 2.0 | As decided holds both lines. Five blocks has the highest (a). |
| fell-light, health lost: light / never laid / Brace | 5.69 / 5.60 / 1.41 | lamp keeps its block 5.97 / 5.60 / 1.41; lit takes a tier 2.10 / 2.53 / 0.40 | No arm beats the Brace. |
| spike-bill, bill per spike (Temper / Fold / Light the Room / Lode) | -0.25 / +15.15 / -2.65 / -1.65 | ring-and-a-half -0.25 / +41.0 / -1.4 / +2.9 (the Fold clears 0.10 acts against the Pick's 0.85); spike two blocks -0.25 / +27.0 / -1.45 / -1.0 | No arm holds for all four. |
| walls | a wall stands 43.2%, mason fights 3.78 turns | walls first 37.6%, 3.70 | Flat. |
| won-fight | 11.4% of digs on the winning turn | one arm | One arm. |
| seam-pay | part 11.1, whole 17.6, none 71.3 | pays whole 7.6 / 18.2 / 74.2 | As decided nearer the middle. |
| course-length | budget 3.7% / 2.2%, order 44.4% / 66.3%, beam 93.5% / 88.7% | 4-4-5: 4.8 / 3.0, 29.2 / 51.8, 96.5 / 92.2 | As decided wins its first two. |
| draw | blocks bind 76.2 / 71.1 / 74.8% at 4 / 5 / 6 | fixed five 68.7 / 45.9 / 35.1% | As decided. |
| dig-price | best share meadow 78.1%, caves 12.5%, Old Country 46.9% | dearer 33.0 / 12.1 / 3.1%; at a seam 14.6 / 12.2 / 21.1%; act step 8: 69.2 / 13.0 / 14.0%; act step 16: 80.7 / 25.2 / 50.6% | Every arm is strictly between none and all. |
| mason-blow (a) / (b) / (c) | mason 97.0% won, (b) 0.492, lead +0.16 over the cairn road (81.0%) | strike-base 89.0%, 0.484, +0.08; strike-none 74.5%, 0.471; fold-squares 97.0%, 0.511; topple-fold 98.5%, 0.504 | strike-base is the one arm that holds both lines, with the lowest lead that holds. |
| temper-step (a) / (b) Tor, Mason, King | 93.0%; 4.5 / 10.5 / 7.5% | waits 55.5%, 0 / 0 / 0; whole 98.5%, 44 / 33 / 33%; two-a-step 82.0%, 4.5 / 0 / 0; quiet 93.0%, as decided; bar by place 52.0% | two-a-step is the lowest (b) above none whose (a) sits in the band of the other roads (81.0 to 98.0%). |
| light-room (a) by road | cairn -13.0, mason -6.5, edge -21.5 points | one arm | Lowers runs won on every road; (b) 0.59 to 0.78. |

## Mechanic actions, and how often

Counted from the logs. Health taken off foes counts each hit up to the foe's health left.

| | Run 1 | Run 2 |
|---|---|---|
| Works (empty) | 49 (1) | 104 (1) |
| Health taken off foes | 5,219 | 8,748 |
| Share of it | Drive Home 47.1%, Mattock 18.3%, Pick 16.3%, Chisel 15.0%, Light the Room 3.0%, Struck Lode 0.3% | Drystone Wall 26.3%, Topple 23.2%, Raise the Fold 15.6%, Pick 12.2%, Mattock 8.8%, Chisel 7.9%, Drive Home 6.1% |
| By act | Act 1 Drive Home 77%; Act 2 Pick 31%, Drive Home 29%, Chisel 24%; Act 3 Drive Home 52%, Mattock 25% | Act 1 Drive Home 39%; Act 2 wall 30%, Fold 19%, Topple 18%; Act 3 Topple 29%, wall 27%, Fold 15% |
| Digs / ore dug | 16 / 89 | 19 / 89 |
| Forge raises | 18 (Drive Home 6) | 19 (Drive Home 0) |
| Spike rings | Temper 15, Light the Room 10, Struck Lode 3 | Raise the Fold 87 |
| Foes woken by noise / told arrivals a win cancelled | 11 / 21 | 37 / 15 |
| Health lost / of it after a first Work | 136 / 132 | 291 / 135 |
| Works that laid Temper | 8 | 0 |

## Each time the game surprised me

1. **Temper is in every opening hand.** Run 1, from Out of the Lake [34] to the King [93], every fight's first draw
   holds Temper. The first hand puts "a spike first" on top (`mechanics/course/index.ts` `init`); Temper grows by 0, so
   it always qualifies. Light the Room is dealt as any card (LN98 is built).
2. **Temper's first Work kills elites.** Run 1 [47], forecast of Temper, Mattock, Pick, Pick: "Mattock fires 9 tiers up,
   at roots-metal +8. Lake Serpent 1 takes 210 ... Pick ... takes 94. Lake Serpent 1 is defeated." (248 health, turn 1.)
   [71]: all three of His Folk dead on turn 1 in the forecast. [81]: "Chisel fires 9 tiers up ... King's Folk 3 takes
   104 ... King's Folk 2 takes 104 ... Mattock fires 11 tiers up ... Mender 1 takes 250." The whole room, turn 1.
3. **Two edges after Temper fell the Act 2 boss.** Run 1 [69]: "Chisel fires 19 tiers up, at roots-metal +18. The Mason
   1 takes 204. Pick fires 20 tiers up ... takes 214. The Mason 1 is defeated." Turn 2; he had dealt 28.
4. **Light the Room's first fire draws a snap from every snapping foe.** Run 1, forecast before [12] with no wall:
   "Starving Wolf 1 snaps back at you. You take 6." three times. It hits every foe, and a snap answers a card laid this
   Work.
5. **Light the Room is never offered at the forge.** The screen says "A card's numbers grow with its tier, but Light
   the Room's do not." Every other card I held could be raised.
6. **Laying over a built thing needs a course full before the Work.** Run 1 [49], forecast "Swing Through on 4, Drive
   Home on 5": "cannot be done now: Light the Room stands on block 5", though block 4 was the only free one.
7. **Ore below the place's metal is stranded.** Run 1 after [69]: "ore: 8 lake-iron" and no forge offer, since every
   card had reached lake-iron. It stayed unused for the rest of the run.
8. **A fight heals 12 whatever it cost.** Run 1 [81]: no health lost, "You heal 8, to 70". Run 1 [25]: 17 lost,
   "You heal 12". A first Work's hit up to 12 is paid back after the fight.
9. **Struck Lode says it rings but not that it shook ore loose.** Run 1 [72]: "Struck Lode on block 1 rings: 1 noise."
   No line names the ore. It shows only at the fight's end, counted as dug: "Seam: dug out; 9 dug this fight" [89].
10. **The Fold lies flat and the fight runs on.** Run 2 [41]: "Raise the Fold on block 3 lies flat." The next Work it
    "stands again with health 8". It rang at every Work either way: 87 rings in run 2.
11. **Swing Through on Swing Through gives a third fire.** Run 1, forecast before [30]: "Swing Through fires again ...
    Drive Home fires again ... fires again", three hits of 48.
12. **The King idles two turns with the kit.** Both runs: turn 1 "Blow does nothing now: you have the shield", turn 2
    "Call Up His Folk does nothing now: you have the horn". He acted first on turn 3 (run 2 [151]: The Great Blow, 52
    past my walls). LN74 still holds.
13. **"Exhausted: 2" with nothing exhausted.** Run 1 after [1]: the Drystone Wall standing and the Lampstone beside
    the course are counted (LN40's item, A1's).
14. **"The last of them are in" while an arrival is told.** Run 1 after [1], next to "A Starving Wolf (16 health) is
    coming." Ask filed in round 4 (LN35).

## Turns where one choice was plainly the only one

- **A lone foe under the finisher.** Run 1 [3], [20], [52], [59]: one Drive Home on the next free block.
- **One free block.** Run 1 [49] to [52]: Cairn, Cairn, wall and Light the Room held four of five caves blocks, so each
  Work was one card.
- **The Fold finishes alone.** Run 2 [129]: "Work, laying no card", and the Fold's 24 killed the last Folk.
- **Survive or die.** Run 2 [101]: 5 health after, Break 68 into the walls and a Thrust of 16 past them. Only Swing,
  wall, Drive Home kept the Mason under the Fold's next hit.

## Rules I had to read twice

1. **Which edges Temper counts in the Work it is set.** Only edges to its right, one step less: two worked edges give 3
   tiers, three give 9 (run 1 [35], [47]). A lone worked edge gives nothing that Work ([68]) but 3 from the next Work.
2. **Topple throws only drystone walls to its left.** A wall on the face cannot be toppled (run 2 after [104]). The
   Fold is never thrown (`toppleFold` 0, as decided).
3. **Raise the Fold's bonus counts drystone walls, not the Fold.** With the Fold and one wall, the wall's hit carried no
   "12 more with two" (run 2 [44]).
4. **The face is always the last block.** A Pick or Mattock there digs and does not hit until the seam is dug out.
   After that it hits (run 2 [95]: Mattock on 4 and 5 hit for 70).
5. **A foe's next move after its first.** On the opening turn the screen says "Strike (next)". Later in the dark it says
   "which is next is not seen" while the order is listed (run 1 after [71]). I counted it from the last move.

## Each fork: the arm my play favours, the turns, and the routes each arm leaves

Routes I met: **Drive Home** (needs Cairns standing, and the forge), **the smith** (Temper plus three worked edges in
one Work), **the mason** (the Fold, a drystone wall, Topple, Grain or Swing on the wall).

| Fork | Arm my play favours | Turns that show it | Routes each arm leaves, and what each asks to arrange |
|---|---|---|---|
| fell-turn | **As decided (four blocks).** | Order decided the meadow: run 2 [19] Swing on the Cairn gave 72 where Cairn then Swing gave 48; run 1 [28] Cairn left of the wall built it at lake-iron and took Slam 22 whole. No meadow Work of mine was a budget turn. Act 1 cost run 2 (Drive Home never forged) 70 to 37 health. | Four blocks asks Drive Home to give up a dig or a stander each Work. Five blocks feeds Drive Home's Cairns most. LN43 keeps Act 1 as it is. |
| fell-light | **As decided (lamp-free).** | A Lampstone beside the course shied every night-thing arrival: run 2 [28] two wolves lost their move. | Lamp-keeps-its-block takes a block from every road. Lit-takes-a-tier lifts every hit after the light, so Drive Home gains most. |
| spike-bill | **As decided; ring-and-a-half breaks the mason.** | The Fold's ring was run 2's bill: Out of the Lake 9 Works [40]-[49], the Act 2 elite 14 Works [61]-[75] (six eels of 65 to 140), The Mason 11 Works [97]-[108] at 5 health. Temper's ring cost almost nothing, since its fights ended in 1 to 3 Works. The job's ring-and-a-half arm leaves the Fold 0.10 acts cleared. | Every spike rings, and Drive Home does not. A steeper ring taxes the Fold most, the road that already pays in Works. |
| walls | **No reading.** | I held no Guard card in either run. | Same routes either way. |
| won-fight | **As decided.** | I dug the Work before a win: run 1 21 told arrivals cancelled, run 2 15. The dig never shares the winning Work (the face is last). | Same routes either way. |
| seam-pay | **As decided.** | I dug part seams when the kill could wait one Work (run 1 [13], run 2 [20]). | Same routes either way. |
| course-length | **As decided (4, 5, 6).** | Set a Prop swung by Swing Through made 6 to 8 blocks (run 1 [29], [68]; run 2 [148]), and the big Works came from that room. | Longer rows feed every road; the mason gains most from room for Swing, wall and Topple. |
| draw | **As decided.** | Hands of 6 to 10 cards; the blocks bound in nearly every Work. | Same routes either way. |
| dig-price | **As decided.** | 18 and 19 raises a run. A lower metal's ore was stranded once the cards reached it (surprise 7). | A dearer forge slows every road; Drive Home and the Picks of the smith lose most. |
| mason-blow | **As decided over strike-base, for a mason with one wall.** | Run 2 won with one drystone wall: the walls' gains were 26.3% of its damage and Topple 23.2%. Each fight already ran 4 to 14 Works, and strike-base would lower the walls' hits. No Drystone Wall was offered in run 2's 18 reward screens. Run 1 saw one, after Three Wolves. | The job grants the mason two walls and a Topple. In play the mason gets its kind rarely, so the job's 97% overstates the road a player builds. strike-base leaves the mason slower. As decided asks for Grain or a Cairn left of the wall and Topple to its right. |
| temper-step | **two-a-step.** | As decided, Temper's set Work killed the Act 2 elite in the forecast (run 1 [47]) and two whole rooms on turn 1 ([71], [81]); the Mason fell to two edges on turn 2 [69]. With Temper always in the first hand, as decided is not rare. | Every arm leaves the smith's road, and each asks for three worked edges in one Work. The steps change only how high it reaches. |
| light-room | **Retune (one arm).** | It cost a block for the fight: run 1 [48]-[52], one free block a Work. It rang 10 times. It took 3.0% of run 1's damage. It helped twice: the 1-health wolves at [14], and arrivals behind the front at [50]-[51]. | It fits no road: it cannot be forged, so the forge cannot raise it. |

## Theories of why, each tested (LN85, LN86)

- **Drive Home carries Act 1 through the forge, not by itself.** Theory: Drive Home multiplies its tier by the Cairns,
  so one forge raise on Drive Home lifts every later hit. The starter deals the Cairn, Swing and Grain beside it. Test:
  run 2 never forged it on a near-equal Act 1. Run 1 left Act 1 at 70/70 (Drive Home 77% of the act's damage); run 2
  left it at 37/70 after fights of 3 to 7 turns (Drive Home 39%). Measured on two seeds.
- **Temper with worked edges is the strongest ability in the pool.** Theory: its lift adds tiers, and past the top tier
  each tier is +10 a hit, so 9 or 18 tiers add 70 to 180 to every edge. The first hand deals it into every fight. Test:
  forecasts in run 1 (surprises 2 and 3). The check `bold.far-stronger` reads Temper at -1.7 excess, because it reads
  every card at the starter's tier, where no edge is worked. I filed ask `T5-strength-tier`. Measured in play;
  inferred for the check.
- **Light the Room is weak for five causes.**
  1. It cannot be forged, and the run grows at the forge (LN95).
  2. It holds a block for the fight on 4 to 6 blocks.
  3. Its first fire draws a snap from every snapping foe that no wall covers.
  4. It rings at every Work, so it wakes arrivals it must then kill.
  5. Cairns and Grain do not raise its numbers.

  Test: the forecast before [12] (cause 3), the forge screens (cause 1) and the Serpent's fight, where it left one
  free block a Work [49]-[52] (cause 2). Before [18] I counted that laying it on turn 1 of the Ice Cave left turn 2
  three free blocks and about 63 damage against the Thaw's 77; without it, turn 2 made 96 [19]. Causes 1 and 3 are
  measured; the size of cause 2 is my count; which cause weighs most is inferred.
- **The mason's long fights come from its own ring.** Theory: the Fold rings at every Work (twice when swung). Each
  third Work wakes a foe one step heavier. The mason hits only the front, so arrivals outpace it. Test: run 2 woke 37
  foes by noise against run 1's 11, over 104 Works against 49. Measured.
- **Struck Lode is worth its ore and little else.** Run 1 laid it twice: 15 damage and 2 roots-metal ore, while its
  fights ended in 2 and 3 Works. Measured; a slow fight would give more ore (inferred).

## Findings, worst first

1. (worst 4; harness, ask `T5-strength-tier`; LN70) **The far-stronger check cannot see the smith.** In play, Temper
   with worked edges kills elites and whole rooms in the Work it is set. The check reads it at the starter's tier and
   finds a weak card, so the build passes with the run's strongest ability unread.
2. (worst 3; this lane, `games/delve/mechanics/course/index.ts` `init`) **Temper is in every opening hand.** The first
   hand puts a spike on top, and Temper qualifies (it grows by 0). The smith's scaler is never a draw: it is always set
   on turn 1. This is what makes temper-step's (b) common.
3. (worst 3; A1 and A3, LN30 and LN55's class) **The arrival treadmill.** Run 2's Act 2 elite fight ran 14 Works and
   The Mason's 11, each with six arrivals of 65 to 185 health with Rise up to 20. Both bosses fell 5 to 8 Works before
   their fights ended.
4. (worst 2; A3's pool) **The mason's kind is scarce in rewards.** In run 2, not one Drystone Wall in 18 reward
   screens; run 1 saw one. The mason-blow population grants two walls.
5. (worst 2; A4, LN74) **The King idles two turns with the kit**, both runs (surprise 12).
6. (worst 1; this lane, `games/delve/mechanics/course/words.ts`) **Struck Lode's loose ore is not said** when it is
   shaken loose, and is counted as "dug" (surprise 9).
7. (worst 1; A1, LN40) "Exhausted" counts things standing (surprise 13).
8. (worst 1; chassis, LN35's ask) "The last of them are in" beside a told arrival (surprise 14).

I changed no code, so none of these has a test yet; each fix needs one that fails without it.

## What felt strong, what felt flat

- Strong: the smith. A Work of Temper, Swing, Chisel, Mattock emptied a room of 438 health.
- Strong: the mason at its height. Swing, Swing, then the wall made three hits of 54 at [152]. Topple then threw 216 of
  wall at the last Folk. It needs Grain or a Cairn left of the wall and a free block to its right, a real arrangement.
- Flat: Light the Room; the King's first two turns; Act 2 fights spent on arrivals after the elite or boss fell.

## Carried and dropped from round 6's player-model-a

Carried: the counters (rewritten for this pack), forecast before most rows, one free run and one limited run, the
fork table's shape. Dropped:
- the fell-turn confirm-seed run: the job's arm reads both lines and LN65 was round 6's;
- the first lead that cannot be followed: I met none;
- the seam line's wrong reason: I did not see it in 153 Works.

## Done and open

Done: two whole runs on Hard, both won, on three routes. Each fork has a reading, with its turns. Theories for Drive
Home, Temper, Light the Room, the Fold's ring and Struck Lode, each with its test. One ask filed (`T5-strength-tier`).

Open:
- Temper always in the first hand (this lane).
- Struck Lode's unsaid loose ore (this lane).
- The far-stronger check's tier (ask `T5-strength-tier`).

Left to their stages: the treadmill (A1, A3), the scarce walls (A3), the idle King (A4), "Exhausted" (A1), the
chassis line (LN35's ask). LN109's plain starter was not in the lane, so I could not play it.

## Turn log

Blocks are counted from 1. F means I read the forecast first.

### Run 1 (seed 1000021): Drive Home, then Temper

- **Wolves at the Door** [1]-[3]: wall, Lampstone, Grain, Pick dig 3 (F: the hidden wolf shies). Cairn, Swing, Drive Home
  killed two wolves at 16 each (F). Drive Home on the last. Forged Drive Home; took a second Drive Home.
- **Walking Rocks** [7]-[8]: Cairn, Chisel, Mattock dug the whole seam (F); two Drive Homes 24 and 16. Forged the second
  Drive Home; took Light the Room to read it.
- **Three Wolves** [12]-[14]: wall, Light the Room, Cairn, Drive Home (F; without the wall the light drew 18 in snaps).
  Pick dug 3 while the light took both wolves to 1. Empty Work; the light finished them.
- **The Ice Cave** [18]-[20]: wall, Pick, Mattock dig 4 (took 7). Grain, Cairn, Drive Home, Drive Home: 48 and 48 (F).
- **Bear in the Hill** [24]-[25]: Grain, Swing, Drive Home 24 and a dig 3 (took 17). Cairn, Drive Home 24.
- **The Great Tor** [28]-[31]: Cairn, wall at lake-iron, Mattock dig 4 (Slam 22 taken whole). Swing on Set a Prop
  (+2 blocks) [29]. Grain, Swing, Chisel twice (two wolves), Drive Home 88 [30] (F). Wall, Pick, Pick, Swing, Drive
  Home (F). Forged both Picks; took Temper.
- **Out of the Lake** [35]-[36]: Lampstone, Temper, Chisel 94, Pick 104, Pick dig 6 (F; Pick on 4 instead killed all
  three). Tempered Mattock 70.
- **Crawlers** [40]-[42]: Temper, Cairn, wall at roots-metal, Swing, Drive Home. Pick 94, Mattock dig 6. Chisel 44.
- **The Thing in the Lake** [47]-[52]: Temper, Pick, Pick, Mattock dig 6 (F; the other order killed the Serpent).
  Cairn, Cairn, wall at roots-metal +1, Swing, Light the Room. Drive Home 136 killed the Serpent [49]. Three Works on
  arrived eels; the light rang each Work.
- **Shell and Eel** [56]-[59]: Cairn, Swing, Drive Home 48 twice, Mattock dig. Grain, Chisel, Pick, Drive Home 68 (F).
  Cairn, Swing, Mattock 70 twice. Drive Home 136.
- **Watch on the Shelf** [64]-[65]: Cairn, Drive Home, Drive Home, Mattock dig (F). Cairn, Swing, Chisel 34 twice.
- **The Mason** [68]-[69]: Cairn, Swing on Prop, Temper, Pick dig 6 (took 28 Spear). Chisel 204, Pick 214 (F).
  Took Struck Lode to read it.
- **His Folk** [71]-[72]: Temper, wall, Chisel 104, Pick 114, Mattock dig 8 (F). Struck Lode, Cairn, Swing, Pick 54
  twice.
- **Lamp-eaters** [76]-[77]: Light the Room, Cairn, Cairn, Drive Home 136, Mattock dig 8 (took 20 reach). Swing, Drive
  Home.
- **The Menders' Yard** [81]: Temper, Swing, Chisel 104 twice, Mattock 250. Turn 1.
- **The Shield-bearer** [84]-[85]: Temper, Cairn, Cairn, Swing, Drive Home 176 twice, wall. Pick 104, Mattock 250.
- **A Mender at the Wall** [88]-[90]: Temper, Cairn, Swing on Prop, Pick 54, Pick dig 8. Struck Lode, Cairn, Cairn,
  Chisel 74, Drive Home 448. Drive Home 308.
- **The King** [94]-[96]: Cairn x3, Prop, Drive Home 378, Pick dig 8. Swing, Swing, Mattock 110 x3. Swing, Drive Home
  378 twice, Drive Home 378: the King and two arrived Folk. He dealt 0.

### Run 2 (seed 1000034): the mason, Drive Home never forged

- **Act 1** [1]-[38]:
  - Wolves at the Door, Under the Floor (Topple threw a lake-iron wall for 24 [7]), Three Wolves (4 turns, -22).
  - The Ice Cave: Swing on the Cairn, 72 [19]; then a roots-metal wall took Crush 23 whole and a Pick dug 4 [20].
  - Bear in the Hill, 5 turns.
  - The Great Tor, 7 turns: health 61 to 25. At [36] Grain, wall at roots-metal, Pick held 44 incoming to nothing.
  - Took Raise the Fold.
- **Act 2** [40]-[108]:
  - Out of the Lake, 9 Works: the Fold lay flat [41]; six eels.
  - The Shell-Beast, 4 Works: the wall grew to 103, then Topple threw 137 [57].
  - The Thing in the Lake, 14 Works: the Serpent died [67]; then 8 Works on eels.
  - Crawlers, 5 Works: Swing on the wall, Topple 116 [83].
  - Watch on the Shelf, 9 Works: Swing, Swing, three Fold hits, a wall and Topple killed the first Watch [88].
  - The Mason, 11 Works: Spear 28 [98]; Grain, Swing, Topple 120 [99]; Break 68 into the walls and 5 health left
    [101]; the Mason dead [102]; Grain, Swing on the wall, 34 twice, won [108].
- **Act 3** [110]-[152]:
  - His Folk, 4 Works: Topple 128 [114].
  - Lamp-eaters, 2 Works: 40 taken past the walls [118]; Cairn, Swing on the Fold, Chisel, Topple 122 [119].
  - The Menders' Yard, 8 Works.
  - The Shield-bearer, 6 Works: Topple 250 [136], 198 [137].
  - A Mender at the Wall, 3 Works: Grain, Swing on the wall, Topple 132 [145].
  - The King, 5 Works: 44 [148], 256 [149], 352 [150]; Swing, Swing on a Pick, 34 x3 [151]; The Great Blow took 52.
    Then Grain, Grain, Swing, Swing, wall 54 x3, Topple 216: the King and two Folk dead [152].
