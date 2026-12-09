# T5 r1 p1: player-model-d (a model player with the engine's tools, playing to win)

## What was played

Two whole runs of the draft pack on Hard, as decided (no fork arm), through `pnpm play:session`, from the gameplay lane. I read the job's 26 chunks (`runs/delve/jobs/T5/r1/p0/`) before the first turn. I also read the course and noise modules' source to learn exact numbers.

| Run | Seed | Result | Low point |
|---|---|---|---|
| 1 | 4401 | Lost in Act 3, fight 2 (The Kept Rooms), turn 1 | HP 14 at Maren; entered Act 3's second fight at 29 |
| 2 | 4402 | Lost at the Act 2 boss (Maren), turn 9 | Entered at 70/70; the noise sent an arrival every turn |

Both runs cleared Act 1 at 70/70. The turn-by-turn log (every row as laid, damage taken, kills, digs, arrivals) is section 4 of `runs/delve/notes/T5-r1p1-player-model-d.md`. The reasoning for each turn is in sections 2 and 3 of the same file. The raw session folders were in the scratchpad (`run1`, `run2`), which is not kept.

## Mechanic actions used (97 turns)

| Card laid | Run 1 | Run 2 | | Event | Run 1 | Run 2 |
|---|---|---|---|---|---|---|
| Pick | 25 | 14 | | things built | 30 | 26 |
| Mattock | 18 | 17 | | ore dug (fights) | 14 (3) | 24 (5 + Lode) |
| Chisel | 16 | 17 | | spike rings | 62 | 63 |
| Swing Through | 11 | 15 | | arrivals that came | 6 | 14 |
| Read the Grain | 10 | 11 | | told, never came | 15 | 14 |
| Pail of Daylight | 10 | 10 | | foes stoned | 14 | 18 |
| Temper / LtR / Lode / Fold | 12 / 5 / 0 / 2 | 0 / 9 / 4 / 0 | | foes shied (Fell) | 2 | 5 |
| Wall / Topple / Lamp / Brace / Prop | 6 / 0 / 5 / 5 / 8 | 11 / 5 / 2 / 13 / 4 | | forge tiers bought | 3 | 5 |

In 55 to 62% of rows in each act, a card that changes what comes after it (Grain, Swing, Chisel's next, Temper) sat to the left of another card, or I laid a Topple. I built something on turn 1 in 11 of my 12 Fell fights.

## Each fork: what the job measured, what my play shows, and the arm my play favours

1. **fell-turn.** The job shows no arm meeting either line: (a) order beats random 13.4 to 16.3% (line: at least 44.8%), (b) budget turns 24.6 to 41.5% (line: under 8%). In my play, 4 of 38 Fell turns had the budget shape (10.5%): run 1 lines 2, 12 and 16, run 2 line 10. On all four, order still decided the result (line 12: Grain, Mattock, Pail = 36, an exact kill; Mattock before Grain = 28, no kill). My play favours **first hand 2 (as decided)**: it put a built thing in every Fell turn-1 hand, and the none and one arms raise (b) in the job. On the flat wall my play favours **flat-wall-leaves**. At run 1 line 1 a flat wall kept its block on the face and closed the seam for the fight. In the job this arm has the best (a) and the best (b), though neither line is met. Five blocks: my play shows nothing either way.
2. **fell-light.** I laid a light in 2 of 4 several-foe Fell fights. Run 1 line 5: two dark wolves shied, saving about 13. Run 2 line 1: the told wolf came in to the standing Lamp, shied, then hesitated, so the dig's bill cost 0 over 5 turns. Once the light has landed, it holds a block for the rest of the fight (run 1 lines 6 to 8, 3 free blocks for 6 cards). My play favours **lamp-free**. In the job it is the only arm where the light beats both controls (−1.19 against dead, −0.92 against Brace, laid 64.7%). lit-takes-a-tier loses to both controls (+0.39, +0.69).
3. **spike-bill.** 29 told arrivals never came: each fight ended within a turn or two of its last tell. On the Fell, the 4 arrivals that did come walked in to a standing light, shied, and cost nothing (run 2 lines 2, 25, 28, 31). In the Salt's long fights, the bill decided the run. In run 2 the act's count opened Maren at noise level 3 with a tell on turn 1 (line 66). Two ringing spikes then sent an arrival every turn: 80, 95, 110, 125 and 140 health, each 4 to 12 harder a hit (lines 67 to 75). Light the Room's own light makes its arrivals shy on the Fell (run 2 lines 25 and 28), which explains why its bill in the job is negative. Of the arms, **ring-and-a-half** gives the largest bills (Temper 26.9, Lode 10.7). No arm makes all four spikes' bills positive, because Fold and Light the Room end Fell fights before anything arrives. spike-two-blocks lowers every bill, which is the wrong way for P1.
4. **walls.** Walls stood in fights of every deck I played. Guard-first and walls-first would have left my health the same on every turn I checked (run 1 line 46). My play favours **guard-first**, weakly. My largest hit was a Topple of a 128-health wall (run 2 line 65), and that hit grows when Guard takes hits ahead of the wall.
5. **won-fight.** Only one dig was on the winning turn (run 2 line 21: Swing, then Mattock dug the seam and hit for the kill). Five more digs fell one or two turns before a win, and the arrivals they told never came (run 1 lines 6, 20, 37; run 2 lines 11, 46). Of my other two digs, one told arrival came in and shied into a standing Lamp (run 2 line 1). The other fight ran six turns, and its arrivals came (run 2 line 36). Rule noise.won makes every late dig free, not only a dig on the winning turn, so the measure (9.2%) undercounts free digs. My play favours **the arm with no build**: a cleared room brings in what was told (ask T4-won-fight).
6. **seam-pay.** I dug a seam in 8 of 26 fights. Every dig emptied the seam in one fire, so "part" never happened. Paying by ore or for the whole seam changed nothing for me. My play: **neutral**. The seam (4 ore on the Fell) is no bigger than a single Mattock dig, so "part" cannot reach a middle share.
7. **course-length.** Five Salt blocks held two built things and still left three free. Blocks bound on every Salt turn. My play favours **as decided**, which also wins in the job: budget turns 1.7% against 2.0%, order beats random 14.6% against 9.7%.
8. **draw.** The hand never ran short in 97 turns, and blocks bound on almost every turn (built things take blocks, and the draw counts every block). My play favours **as decided (over)**. Under fixed five the job binds 18% at six blocks.
9. **dig-price.** I bought 8 forge tiers over the two runs, and the tiers on Mattock and the Wall changed fights: run 1 line 12 killed on turn 1, run 2 line 65 hit for 128. I dug in 3 of 12 Salt fights. The reference player's best policy in the Salt and the Hall is ore-none (about 6%) in every arm, so no arm reaches "strictly between none and all in every act". My guess at the cause: the reference player does not time digs for the free dig of noise.won. The act's count opened 9 of my 12 Salt fights with a tell on turn 1, and that cost more than any of my digs. My play favours **act-step-sixteen**, weakly, and the forge price as decided.

## Surprises (what I expected, and the line the rules gave)

- I expected the told wolf to come in. Run 1 line 8: "What stirred past the light never came." The room was cleared first.
- I had made no noise in the fight. Run 1 line 41: "Something stirs past the light." on turn 1 (the act's count).
- I expected the fight to end with Maren. Run 1 line 62: Maren fell, and the fight went on against two eels the noise had sent.
- I expected a second Pail to stone the foes again. Run 1 line 35: "takes 10", with no second lost move.
- I did not expect the wave eel to enter mid-Work. Run 1 line 30: the wave eel came in during the Work, and the Pail to its right stoned it at once.
- I did not expect Swing Through to double a spike. Run 1 line 67 and run 2 lines 24, 53, 62: before a spike, Swing makes it fire twice and grow by 2 in one Work. Before a wall it mends the wall twice ("A wall mends 34" at run 2 line 58, because Chisel's next raises the wall's mend tier).
- I expected to use the forge. Run 2 line 22: the forge offers were printed, and every one was refused.
- I expected an elite in every act on Hard. Run 2's Act 1 and run 1's Act 2 had none.
- I expected to fight both day-5 leads. Run 2 line 60: the midpoint and the elite were both due on day 5, the elite was forced, and the midpoint never ran.

## Turns where one choice was plainly the only one

Run 1 line 12 (Grain, Mattock, Pail = 36 against 36). Line 16 (30 against 29). Line 43 (Chisel, Pick, Light the Room = 93 against 92). Lines 21, 26 and 31 (a lone Mattock right of Temper). Line 62 (Swing, Pick, Pick, Pail: the only kill that lived). Line 71 (no row survived; most walls). Run 2 line 65 (Swing, Chisel, Topple the 128 wall). Run 2 line 75 (no row survived).

## Rules I read twice

- light.fell: "its hits pass Guard, not walls". It means an unlit foe's hit ignores Guard, but walls still take it (run 2 line 9: "0 into Block" while I held 6 Block).
- The Work line says "blocks counted from 0", but the action list and the course print blocks from 1.
- course.face: any digging card whose last block is the face digs instead of hitting. Mattock on blocks 3 to 4 of a 4-block course digs.
- noise.act-count says "12 noise". noise.mark says "a multiple of 3". The units are the same, but it is not obvious that they are.

## Defects and findings (the worst first; each is in `found`)

1. **Arrivals outgrow a boss fight (design).** With two or three ringing spikes, every Work wakes an arrival, and each comes one level heavier (run 2, Maren lines 67 to 75). Past turn 5 a boss fight cannot be won, and this ended run 2 from 70/70.
2. **The Hall's first turn can be unanswerable (tuning).** Run 1 line 71: 47 hidden damage came on turn 1 (Hammer 19 with batter, two Strikes of 14). The best answer the hand allowed was 27 wall health. With 12 healed a fight, no rest and no shop, that is a loss with no choice in it.
3. **The forge is unreachable at three points** (ask T5-hub-days): on forced days, between the day-5 fight and the boss, and between acts. Its printed names are also refused as commands.
4. **Hard's elite is missing in some acts, and the midpoint is dropped** when both fall due on day 5 (ask T5-must-follow).
5. **The seam's reach line ignores a covered face.** It prints "#3, #2 reach it" while a flat wall, Lamp or Light the Room stands on the last block (the screen after run 1 line 1; run 1 line 25; run 2 line 29). The cause is `observe` in `games/delve/mechanics/course/index.ts`, which never checks `faceOf`.
6. **The forge offers raises that change no number.** 5 of 10 offers at run 1 line 9 and 9 of 14 at run 2 line 41 (Swing, Grain, Lamp, Topple, Prop, Pail, Muffle, Light the Room, Lode, and Temper in run 1). No offer shows the numbers before and after. Source: `forge.ts` `raisable`.
7. **Gold has no use.** 479 and 364 gold went unspent: delve's `offDutyPerAct` is 0, so no Fence, rest or shop ever opens.
8. **The board prints the first game's words** (ask T5-board-words): "Hints: boot.", "(red pencil)", and "a relic" in an elite reward that never comes. The day numbers in forced-lead lines are also wrong (ask T5-must-follow).
9. **"Incoming: 8, 3 after Block" at Block 0.** The 5 is a flat wall's coming mend, but the line calls it Block (run 1, after line 1).
10. **The Fell costs a strong player nothing on Hard.** Both runs ended Act 1 at 70/70.

What felt strong: the row firing left to right. Swing before a spike or a wall, and Chisel's next card landing on a wall, are real discoveries. Temper with a forged Mattock hit for 70, 90 and 110. The mason line (Chisel, Swing, Wall, Topple) hit for 128. Pail against night things. A Lamp that neuters a dig's arrival on the Fell. What felt flat: Lampstone after its first turn, Read the Grain and Brace once a spike stands, Dazzle, Burst the Vein and Hone (offered often, never worth a block), and the Hall's turn 1.

## The gate, part by part

- "Each fork has a named measure and direction": all nine forks in `games/delve/bible/forks.json` carry a measure and a direction written before measuring. Above, I reported my play against each one, by number and log line. This seat does not close forks; the referee does.
- "At most two forks stay open": I closed none. My play points to two that cannot close on their own measure. **won-fight** has no built alternative (ask T4-won-fight). **fell-turn** has no arm meeting LN20's and LN23's lines. That is a broken promise of the plan for the referee to record.

## Done, and open

Done: two whole runs on Hard, 146 logged actions, the job read, every fork answered from play, and three asks to the harness.

Open: no run reached Act 3's boss, so Stowe and the kit were never played. The fell-turn lines are unmet by every arm. The noise has no cap at bosses. The Hall's first turn is too heavy. The forge is unreachable at three points. Every defect above is a finding for a fixer: I changed no code and wrote no tests.
