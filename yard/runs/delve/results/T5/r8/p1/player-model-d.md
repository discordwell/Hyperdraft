# T5 r8 p1: player-model-d (a model player with the engine's tools, playing to win)

## What was played

I read the job first (`results/T5/r8/p0.json`, 146 chunks; my aggregation of its whole-run chunks is `job-agg.txt` in my scratch folder). Then I played two runs of the pack as the gameplay lane holds it, on Hard, through `pnpm play:session`, with `session forecast` before most rows. I changed no code.

| Run | Seed (dev) | Deck plan | Result | Where it ended |
|---|---|---|---|---|
| 1 | 1003370 | The starter as dealt; every reward card skipped; grow only at the forge (13 raises) | **won**, 103 lines | The King fell on turn 5; I ended at 18/70 |
| 2 | 1003370 | Run 1's lines 1 to 25 replayed, then Raise the Fold, Light the Room and Temper taken | unfinished, 65 lines | Stopped at the Act 2 boss's reward, 54/70 |

Run 1 tests a theory, not a whim: LN95 and LN104 say the strong player wins most Hard runs with the bare starter, and that any added card costs runs. I played that line by hand to see whether a careful player finds it, and where it is tight. Run 2 branches the same seed at the first rare offer, to read the three open whole-run forks in play.

The turn-by-turn log, with the reason for each row, is `run/notes/T5-r8p1-player-model-d.md`. The session folders are `yard-trunk-lanes/delve/scratch/T5/r8/p1/player-model-d/run1` and `run2`. Each holds a `report.json` that passes `play:session check` (run 1: 7 observations, 51 picks; run 2: 5 observations, 33 picks).

## Mechanic actions used

| | Run 1 (61 Works) | Run 2, lines 26 to 65 |
|---|---|---|
| Cards laid, most first | Drive Home 43, Swing Through 33, Read the Grain 30, Pick 23, Cairn 18, Chisel 18, Mattock 18, Drystone Wall 15, Lampstone 1 | Pick 14, Chisel 10, Drystone Wall 7, Mattock 7, Drive Home 6, Cairn 5, Temper 5, Read the Grain 4, Raise the Fold 4, Swing Through 4, Light the Room 3 |
| Cairn's block | Block 1 in 18 of 18 lays | Whole run: block 1 in 7 of 9; block 2 once (the flat Fold held block 1, line 37); block 5 once, to keep blocks 1 to 4 free for Temper (line 64) |
| Drive Home rightmost of the row | 28 of 43 lays | 11 of 14 (whole run) |
| Digs, ore | 13 digs, 58 ore | 8 digs, 32 ore (whole run) |
| Damage dealt, by card (overkill counted) | Drive Home 64.7%, Mattock 25.3%, Chisel 6.8%, Pick 3.2% (5,913 in all) | Mattock 46.3%, Pick 22.0%, Chisel 14.9%, Drive Home 8.9%, walls under the Fold 4.7%, Light the Room 2.2%, the Fold 1.1% (2,302) |
| Kills | Drive Home 33, Mattock 7, Chisel 3, Pick 2 | |
| Health lost | 218 over 18 fights; 11 fights at 0 | 84 over 12 fights |

## The forks: the job, my play, and the arm my play favours

I am a player seat and close no fork. Job numbers are 200 dev seeds an arm for the three whole-run forks and 20 for the rest.

### The three open, whole-run forks

1. **mason-blow.** Job: as decided, the mason wins (a) 97% with (b) 49.3% and a lead (c) of +16 points over the cairn road's 81%. strike-base reads 89%, 48.4% and +8. strike-none reads 74.5% and −6.5; it fails (a), since 74.5 is under the cairn road's 81. fold-squares reads 97%, 51.1% and +16. topple-fold reads 98.5%, 50.4% and +17.5. **By the named measure, strike-base:** it has the lowest (c) among the arms whose (a) is at least 81 and whose (b) is not above 49.3. My play does not separate the arms, because I held only one Drystone Wall. It shows what the fresh strike is worth with one wall: 12 at line 31 and 8 at line 36, about a fifth of the row's damage on those turns. The Fold's real worth in run 2 was as a wall. On line 30 it ate the Tor's Slam 22, the hit that cost run 1 34 health on the same seed (line 30 of run 1). Run 2 left the Tor at 70/70. The mason's own blow dealt 1.1% of run 2's damage. Every arm leaves all three roads. strike-base asks the mason to stack walls for his height, not to build one at a time.
2. **temper-step.** Job (the smith with every edge worked): as decided wins (a) 93%, and the Tor, the Mason and the King fall on their first Work in (b) 4.5%, 10.5% and 7.5% of runs. two-a-step reads 82% and 4.5/0/0. waits reads 55.5% with no first-Work kill. whole reads 98.5% and 44/33/33. quiet reads the same as as decided, with noise 32.7 against 36.5. bar-by-place reads 52%. **By the named measure, two-a-step:** its (b) is the lowest above none, and its (a) of 82% is inside the 81 to 98 band the other roads span. My play shows why as decided's height is too much. Temper went off on its first live Work with the starter's own edges once they were forged to bluesilver (line 37: 104, 114 and 94). With three worked edges, one Mattock fired 18 tiers up for 390. That felled the 248-health Act 2 elite on its second Work (line 48) and the Mason on his second Work, after he had acted once (line 65, 390 against his 389). The smith's arrangement is real: the three edges must be laid in one Work, and the face takes only a Chisel, because a Pick or a Mattock there digs. So the smith wants four empty blocks and fights the Fold, the Cairn and Light the Room for places (line 47, line 64). With two-a-step the road keeps that arrangement and gives the boss a turn. Both arms leave all three roads.
3. **light-room** (one arm, read for the card's retune). Job: (a) runs won with Light the Room given after fight 3, less without it, is −13 points for the cairn road, −6.5 for the mason and −21.5 for the smith (gained 4, 2 and 4 runs; lost 30, 15 and 47). (b) a card is left in hand while no block is free in 78%, 59% and 68% of the Works after it is set. (c) it deals 3.3% to 4.4% of the damage. **My play agrees with the job: the card lowers the decks it joins, and the cause is the place it holds.** I laid it three times. At the Tor (line 33) it took the last free block of four, behind the Cairn, the wall and the Fold. The next Work the course was full and I laid over it after one pulse of 5 (line 34). In the Crawlers (line 42) its first pulse of 5 finished a crawler, and its light settled the Ravenous. That was the one Work where it earned its block. In Shell and Eel its rings joined the Fold's and Temper's, and three eels came in over two Works (lines 53 and 54: 65, 80 and 95 health). It dealt 2.2% of run 2's damage. The useful part, a light that stays, is what the Old Country lacks. In run 1 a Lampstone laid in the Shield-bearer's third Work (line 89) showed every intent for the rest of the fight. On line 79 the hidden Hammer battered my wall for 38.

### The other forks (closed)

4. **fell-turn** (closed; as decided = the flat wall leaves). Job: as decided (a) 51.3%, (b) 1.8%, 2.97 free blocks; fell-five-blocks 67.6%, 1.6%, 4.17. That is 16 points over as decided on (a), past the interval of about 7, and both lines now hold in every arm except flat-wall-keeps, whose (a) is 40.6%. first-hand-none reads 53.2% and 2.9%, and first-hand-one 53.1% and 2.8%. In my play order decided most meadow turns. Line 1: Cairn first and the wall second, then the dig, against two hits of 8. Line 7: Swing before Grain fires the Grain twice, for Drive Home at roots 24 and a whole-seam dig, against 12 twice and 3 ore. Line 30: Cairn, Grain, Pick, Chisel for 48 with snaps, against a dig. The named measure favours five blocks. **My play favours four, as decided**, because LN43 holds Act 1's curve on Hard as right. Five blocks lets the starter stand a third thing on the first turn. In run 1 it already felled the midpoint Bear on turn 1 at four blocks (line 28). The referee weighs this.
5. **fell-light** (closed: lamp-free). Job: as decided costs 5.69 health against 5.60 with the light never laid and 1.41 with a Brace in its slot, so it fails both controls. lamp-keeps-its-block costs 5.97. lit-takes-a-tier costs 2.10 and beats never-laid by 0.43 but not the Brace. **My play favours lit-takes-a-tier** for the same reason round 6 gave: it is the only arm that beats the dead light. In run 1 the walls answered the meadow and I never laid a Lampstone there.
6. **spike-bill** (open as the variant ring-and-a-half). Job: as decided bills Temper −0.25, the Fold +15.15, Light the Room −2.65 and Struck Lode −1.65; the Pick's deck clears 0.85 of meadow acts. ring-and-a-half bills the Fold +41, but the Fold's deck then clears only 0.10 of acts. That fails "must not fall below the Pick's" and makes the Fold a trap. In my play (run 2, as decided) the bill came as arrivals and Works, not health. Three rings a Work (the Fold, Temper and Light the Room) told eels in the Crawlers (line 42), and the win cancelled three told arrivals (line 43). Three eels came in Shell and Eel (lines 53 and 54); the fight took five Works and cost me 5 health. **My play favours as decided**: the bill is real at one noise a ring once two spikes stand.
7. **walls** (closed; as decided). Job: a wall stands in 43.2% of turns against 37.6% under walls-first; mason fights last 3.78 turns against 3.70. My decks held no Guard card, because I skipped Brace three times. **Neutral** in play. The job favours as decided.
8. **won-fight** (one arm). Job: 11.4% of 519 dig turns fall on the winning turn, and arrivals cost 0.046 health an ore. In play no dig shared a Work with the kill: the face is the last block, and the Work ends at a kill. On line 16 I took a turn to dig with a wall up rather than kill, and the win the next turn cancelled the tell. **As decided.**
9. **seam-pay** (closed; as decided). Job: in part 11.1%, whole 17.6%, none 71.3%, against 7.6%, 18.2% and 74.2% when only a whole seam pays. Part digs paid on line 16 (3 of 4) and line 79 (7 of 8). **As decided.**
10. **course-length** (closed; as decided). Job: caves budget 3.7% and order 44.4%, Hall 2.2% and 66.3%, against 4.75%, 29.2%, 2.97% and 51.8% at four-four-five; the beam's share falls (93.5% and 88.7% against 96.5% and 92.2%). The Old Country's six blocks held Cairn, Grain, Mattock, Swing and Drive Home for 266 on one Work (lines 97 and 99). **As decided.**
11. **draw** (closed; as decided). Job: blocks bind in 76%, 71% and 75% of turns at four, five and six blocks, against 69%, 46% and 35% at a fixed five, where the hand runs short in 4.9% of six-block turns. My hand never ran short. **As decided.**
12. **dig-price** (closed; as decided). Job: the meadow's best policy takes 78% of its ore. In play the dig was right early in each act and wrong late. Once the numbered cards reached the place's top metal, ore bought nothing. I refused the dig at line 30 (the meadow's ore buys only the last stone Pick), line 59 (lake-iron ore cannot buy a roots tier), and line 97, where I left 3 ore and the seam's 8 unspent because every numbered card but the Picks was at roots-metal. **As decided.**

## The strength gate (LN70, LN109), and a theory of why

The hq-check reading (`jobs/hq-check/delve/lab/strength.md`) says Drive Home "does the starter's work": 55% of the damage for 29% of the effort, against a line of 18 points. Cairn, Read the Grain, Swing Through, the wall and the Lampstone read 0% damage and 0% effort.

**Theory (LN86), from play.** At one Cairn, Drive Home is a two-size hit in one block: the same size as a Mattock, in half the room. So it is where the starter's lifts land: the Cairn's tier, the Grain's, the Chisel's, and the Swing's second fire. The check credits every lift to the card it lands on. It also leaves the lifters out of the effort, because they deal no damage.

**What I tested in play.** At the same lifts the two hit alike: on run 1 line 99 the Mattock dealt 90 and Drive Home 88, both at roots-metal +2. When Drive Home was not in hand, the Mattock took the lifts. It dealt 25.3% of run 1's damage and made 7 kills, among them 70 at line 59 and 90 at line 74. I never drew two Cairns (I took none), so all of run 1's 64.7% came at a count of one.

**What the theory predicts.** Moving Drive Home alone out of the starter would move the reading to the Mattock. LN109's arm also moves the Cairn, the Grain and Swing Through, and the theory says that is needed. Temper is the same shape on its own road: in run 2 it put 390 on one Mattock (lines 48 and 65). The check reads the starter as dealt and random drafts at the starter's tier, so it cannot see this. That is LN58's gap, already known.

## Each time the game surprised me

- "The discard pile is shuffled into a new draw pile of 6. You draw Swing Through (stone)." I had kept the Cairn in hand to lay next turn, and it did not come back (run 1, line 8). The plain play, LN90's kind, is to lay a standing card the turn it is drawn.
- "Drive Home fires 2 tiers up, at roots-metal. Woken Bear 1 takes 48." The midpoint fell on the first Work (run 1, line 28).
- "Drystone Wall on block 2 takes 38: a battering hit of 19 strikes a wall twice as hard." The Mender's intent was hidden, and its list said only "Hammer (next)" (run 1, line 79).
- "Seam: 8 roots-metal ore left; ... no digging card in your hand is a high enough tier for roots-metal." The next Work, a stone Pick lifted two tiers dug 4 (run 1, lines 86 and 87).
- "Raise the Fold on block 3 stands again with health 8." My wall's mend of 12 hit nothing that Work, and the Fold struck nothing either (run 2, line 33). I had laid the wall to the left of the Fold.
- "Mattock fires 18 tiers up, at roots-metal +17. Lake Serpent 1 takes 390" (run 2, line 48).
- The King's intent said "and mends 12, unless you have the bucket the King's menders patch him with" while I held the bucket from line 83. He did not mend (run 1, line 101).

## Turns where one choice was plainly the only one

Run 1: line 28 (Cairn, Chisel, Drive Home kills the Bear), line 97 (the 266 row kills the Mender), line 103 (Grain, Swing, Drive Home, Chisel kills the King and the folk), and line 102 (no Drive Home or Mattock in hand: wall for the folk, Picks into the 35 Guard). Run 2: line 32 (one free block, the face: Drive Home), line 34 (a full course: lay over the flat Fold and the light, keep the wall, or the Tor snaps), and line 65 (Mattock and two Picks on blocks 1 to 4).

## Rules I had to read twice

- Swing Through doubles the next block, standing things included. On run 1 line 81 the forecast showed Swing on block 4 doubling the wall on block 5, not Drive Home on 6.
- Raise the Fold reads in block order. A wall to the left of a flat Fold mends by no Fold, and a Fold that stands again strikes nothing that Work (`work.ts` header). No card's words say it.
- Temper's "one step less" in the Work it is laid (line 37 against line 42), and "every ... you lay" counts a stone edge as lifted while only bluesilver or better counts toward the step.
- The forge's top: each place's forge raises only to its own metal, so ore stops buying anything once the numbered cards reach it.

## Defects and findings, worst first

1. **No reward card is needed to win Hard: the starter plus the forge carries the run** (design; LN77, LN84, LN93, LN95, LN104; the fixer's arm under LN109). Run 1 won with the starter as dealt (11 cards with Rubble) and 13 raises. It skipped 17 reward screens, 51 cards in all, 8 of them rare. The starter's own engine dealt all the damage: Drive Home and the Mattock dealt 90%. The midpoints fell on their first Work (lines 28 and 97), and the Mason on turn 3. My theory: the starter already holds the lifters (Cairn, Grain, Swing, the Chisel's tier) and two two-size hitters (Drive Home, Mattock). The forge raises the hitters, and a reward only dilutes an 8-card hand that must hold a lifter and a hitter. That is the triage's to weigh against LN109's starter of plain hits.
2. **Temper as decided reaches 390 in one hit from the starter's own edges** (fork temper-step; LN44, LN74). The Act 2 elite and the Mason both fell on their second Work (lines 48 and 65). The named measure picks two-a-step.
3. **Drive Home reads far stronger because it is where the lifts land** (gate `bold.far-stronger`). See the theory above. The prediction is that the reading moves to the Mattock unless the lifters move too.
4. **The seam line says no card can dig when a lifted one can** (this lane: `games/delve/mechanics/course/words.ts`, `faceLine`, line 495). "no digging card in your hand is a high enough tier for roots-metal" on run 1 line 86; a stone Pick right of a Cairn and a Grain dug 4 on line 87. The reach reads bare tiers. Regression test: with a Cairn in hand and a bluesilver Pick, on a roots-metal seam, the line names the Pick or says a lift reaches, and never says no card is high enough.
5. **Raise the Fold's order rule is in no card's words** (this lane: the Fold's text in `kinds.ts` and `words.ts`). A wall laid left of the Fold loses its blow whenever the Fold has been flattened, and the Fold standing again strikes nothing (run 2, line 33). Either the words say "walls to its right", or the plain play (the Fold first) belongs in the leaf as LN97 does for the Cairn.
6. **The King idles for three of his moves when the kit is whole, and his one live threat is a reach hit** (A4; LN45, LN54, LN74). His opener did nothing (the shield), his call did nothing (the horn), his mend did nothing (the bucket), and he guarded. The Great Blow on his fourth move took 52 of my 70 (line 102). A deck with no Guard has no answer to it but the race.
7. **The intent still prints the bucket clause when the bucket is held** (harness: ask `T5-unless-held`, filed this round by first-timer-b). Another instance: run 1, line 101.
8. **Hidden intent in the Old Country** (T3, A1; LN53). The Menders' Yard's battering Hammer cost 18 on turn 1 (line 79). A Lampstone answered it for a whole fight when I could spare the block (line 89).
9. **An elite pays a common offer and 30 gold, and gold has no use** (A1, A4; LN28, LN45 (3)). The elite offers were Read the Grain, Dazzle, Mattock (line 13) and Mattock, Brace, Swing (line 93), with 569 gold unspent at the end.
10. **"Exhausted: 2" counts the Cairn and the wall standing on the course** (A1; LN40). Run 1, line 2.

## What felt strong, and what felt flat

Strong: the row's order in every act, and the forecast, which caught two of my misreads (Swing on a wall, line 81; laying over the wall would cost a snap, run 2 line 34). Temper's first live Work. The Fold as a wall. The light that stays in the Old Country.

Flat: the King until his fourth move. Light the Room's pulse next to the place it holds. Ore once the place's top was reached. Every reward screen in run 1.

## What I carried from the last result, and what I dropped

The base is the trunk as it stands after T4 round 4, not round 6's player-model-d (`results/T5/r6/p1/player-model-d.md`), which this replaces. Carried: its fork-by-fork form and its readings of seam-pay, won-fight, draw and course-length, which my play repeats. Dropped:

- Its finding 3 (no word that a dark foe opens on its first move). The lists now say "Strike (next)" on turn 1 (run 1 line 20; LN67, LN94).
- Its finding 4 (the variant's ring words). I did not play the variant.
- Its finding 1 (Act 3's first turn). On this seed the first-hand rule and full health kept me alive. The Menders' Yard still took 18 on turn 1.
- Its "Drive Home is still the one route". This round's play shows three roads that win, and LN73 accepts them. What remains is that the starter needs no road at all (finding 1).

## Done, and open

Done: the job read and aggregated; one whole Hard run won with no reward card; Acts 1 and 2 on the same seed with the three rare spikes; every fork answered from the job and from play by line number; a theory of the strength reading tested against play; both `report.json` files checked. No ask filed: the one harness wording item is ask T5-unless-held. Model runs started: 0.

Open in this lane, for the fixer, each with a regression test: finding 4 (the seam line) and finding 5 (the Fold's order in its words or in the leaf). Left to the triage, the fixer under LN109, and later stages: findings 1 to 3 (T5's fixer and A3), 6 (A4), 7 (harness, ask T5-unless-held), 8 (T3, A1), and 9 and 10 (A1, A4). Not played: Act 3 with the spikes, the ring-and-a-half variant, and the plain-hits starter of LN109, which the session cannot select (`--tuning` takes only a named variant).
