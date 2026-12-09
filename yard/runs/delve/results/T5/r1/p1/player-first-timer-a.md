# T5 r1 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Game: delve (The Buried Sun), the draft pack, Hard, through `pnpm play:session` in the gameplay lane.

## What was played

| Run | Seed (dev pool) | End | Lines | Log |
|---|---|---|---|---|
| 1 | 1003503 (index 500) | lost, Act 2 day 5, the forced elite (Sea Serpent), turn 4 | 76 (4 refused) | `run/notes/T5-r1p1-player-first-timer-a/run-1003503/` |
| 2 | 1003510 (index 501) | lost, Act 3 day 3, The Heat-Hungry, turn 3 | 115 (3 refused) | `run/notes/T5-r1p1-player-first-timer-a/run-1003510/` |

Every turn, with what I sent and why, is in `run/notes/T5-r1p1-player-first-timer-a/play-log.md`. Both logs replay clean (`pnpm play:session replay --dir <run folder>`). Line numbers below are the driver's `[N]`, run 1 as `R1[N]`, run 2 as `R2[N]`.

Run 1 built spikes (three Light the Room and Struck Lode). It won Act 1, then died to the Serpent with a full course and a dead hand. Run 2 built walls (three Raise the Fold, the Drystone Wall, Topple and Pails). It lost 12 HP in all of Act 1 and won Act 2's boss. In Act 3 two hidden hits went past 58 health of walls on turn 1, and the run died two turns later.

Model runs started: none. I played every turn myself; no runner from `yard/packages/players` was used.

## The front page

There is none. `game.json` names no wiki, so there is no front page, and `pnpm wiki:manual` refuses a game with no wiki. The only thing a new player is shown is the text game's screens. I read only those while playing. I had also read the brief's late notes and `forks.json`, which describe the mechanic in design words. Where that knowledge helped me, I say so.

Where a first-timer is lost, in the order I met it:

1. **The first screen.** Every card in hand says `[cannot play: a card is laid on the course and fires when you Work (rule course.width)]`. The actions list offers one card per Work only ("Work: Lampstone+ #10 on 1"). A natural multi-card command was refused (`unknown command`). The only way to lay several cards is the key form on the Work line, `endTurn:<card>@<block>,...`, where `<card>` is the `#` number and blocks are "counted from 0". The course and the actions list number blocks from 1 (R1[0], R1[1]).
2. **Width.** No card shows its width, at the reward or in hand. I learned that Mattock is 2 wide and Sledge 3 wide only from which blocks the list offered. I took Sledge and never laid it once: with two things standing there was no room (R1[6], R1[10]-R1[13]).
3. **What the face does.** "On the seam's face, dig 2 in place of the rest" on the rightmost block meant a Pick laid there dug and did not hit. Twice in the first fight my only hit was the one Pick on block 3 (R1[2], R1[3]).
4. **Hit words.** Intents show only a name and a number ("Lunge 19", "Thrash 15x2", "Frost Grind 8"). Some pass walls, some hit walls double, some freeze blocks, and nothing on the screen says which. This killed run 1 (R1[76]) and nearly killed run 2 (R2[113]).
5. **"#N reach it".** I read the seam line as "these cards can reach the face from where they would go". It is a material check: a slate Pick cannot dig salt-iron, and on the face it hits instead (R2[70]).

## Mechanic actions used, and how often

Counted from the two logs (cards laid by name, and the event lines the game printed).

| | Run 1 | Run 2 |
|---|---|---|
| Works (turns) | 51 | 83 |
| "Work an empty course" (nothing could be laid) | 7 | 0 |
| Built things laid ("A card stands on the course") | 37 | 50 |
| Digs / ore dug | 5 / 14 | 10 / 44 |
| Spike rings | 78 | 114 |
| Arrivals | 28 | 59 |
| Lines saying a stir "never came" (the fight ended first) | 8 | 10 |
| Night things shied from a light | 6 | 7 |
| Foes turned to stone (Pail of Daylight) | 3 | 18 |
| Wall mends (with the Fold, each one a hit) | 15 | 110 |
| Topple throws | 0 | 3 |
| Course blocks added (Set a Prop) | 2 | 19 |
| Blocks frozen by rime | 1 | 3 |
| Raises at the forge | 7 | 8 |

Cards laid, run 1: Pick 19, Light the Room 16, Brace 13, Drystone Wall 11, Mattock 10, Swing Through 9, Chisel 7, Struck Lode 7, Read the Grain 5, Lampstone 3, Burst the Vein 2, Set a Prop 2, Pail of Daylight 1. Run 2: Mattock 32, Chisel 26, Brace 26, Raise the Fold 22, Pick 19, Set a Prop 19, Read the Grain 16, Drystone Wall 15, Swing Through 15, Lampstone 13, Pail of Daylight 11, Topple 4.

## Surprises: what I expected, and what the rules gave

The target is at most 2 for a first-timer who read the front page (`front-page.surprises`). With no front page, I met 22 that changed a decision or cost HP:

1. Lampstone: "Stands. Every foe is lit." gave "A night thing shies from the light and loses its next move" (R1[1], R1[10], R2[1], R2[27]). The card never says so.
2. "Frost Grind 8" / "Breath of Rime 6" gave "A block of the course freezes" / "2 blocks of the course freeze" (R1[19], R2[16], R2[20], R2[22]).
3. The Drystone Wall says "Hits on you strike walls first", yet "Lunge 19" went past a standing wall: "Sea Serpent: you take 19", with no "A wall took" line. I died (R1[76]). The same happened with "Thrust 8x2" (R2[68]) and the hidden Heat-Hungry hits, "you take 20" twice past 58 wall health (R2[113]).
4. "Thrash 15x2" gave "A wall took 16", while the hit line beside it said "8 taken before Block" (R1[75]).
5. The Pick's "On the seam's face, dig 2" did not dig on the Salt's face with a slate Pick, because "no card in hand reaches it" means a material check (R2[46], R2[70]).
6. Raising Light the Room and Struck Lode to slate ("Raise Light the Room #14 to slate: 4 bluesilver ore") changed no number on either card, and the raised Light hit 5 like the plain one at number 1 (R1[47]-R1[48], R1[53]). The same held for Pail of Daylight, and for Raise the Fold's spike part (R2[48]-R2[49]).
7. Ice Cave and Sea Serpent leads say "Reward: 30 gold, a relic and a card". No relic ever came (Relics: none after R1[27] and R2[24]).
8. On a forced day the screen lists eleven raises under "Between fights (does not end the day)", but the actions list holds only the forced lead. Typing a raise is refused (R1[28], R2[30]).
9. After an act's midpoint the boss starts on the next line, and after a boss the next act's first fight starts on the same line ("ACT TWO: THE SALT." then "A fight begins"). The forge never opens between them, so ore dug late in an act waits a whole act (R1[34], R1[41], R2[35], R2[42], R2[94]).
10. Day 5's banner says the midpoint "must be followed on day 11" (R1[28]) and the elite "by day 10" (R1[71]), while each lead says "on day 5 it must be followed".
11. "2 things that stirred past the light never came" ended the Ice Cave. The next fight opened with "Something stirs past the light", and that wolf came in (R1[27], R1[29]). The noise carries between fights, and no line says so.
12. "The last of them are in: beat the 2 standing to pass the fight" was printed while a wolf stirred, and that wolf then came in (R1[30]; again at the screens after R2[2] and R2[58]).
13. With the course full, the only action is "Work an empty course", and the whole hand is dead. That includes Set a Prop, which needs a free block to make one (R1[59]-R1[62], R1[69]-R1[70], R1[74]-R1[76]).
14. A dig "on the winning turn" never happened. The face is always the rightmost block, so a hit to its left that kills the last foe ends the fight before the dig fires (R1[45]).
15. Pail of Daylight ("Every night thing turns to stone") did nothing and printed nothing in the Noon Hall (R2[103]). The Lampstone made the Ice-Cave Thing lose nothing (R2[18]). No screen says which foes are night things.
16. The Noon Hall's "the glare hides every intent" hid every intent, every turn, until a light stood (R2[95], R2[103]).
17. Topple ("Throw down every drystone wall to the left") printed nothing and threw nothing with only Raise the Folds to its left (R2[68]).
18. The Drystone Wall "mends", and I read that as healing to its first height. It climbs without limit: 35, 55, then 312 (R2[39], R2[40], R2[92]).
19. The Act 1 boss died and the fight went on against the wolves its noise had woken (R2[40]). Maren died on turn 7 and the fight ran to turn 10 (R2[90]-R2[93]).
20. A reward card comes in below the starter's tier ("Raise Sledge #12 to slate") and reads without the "+" (R1[7]).
21. Leads appear that cannot be followed. "Salt-Eels" and "The Household" are listed as new, the actions do not offer them, and a day later "“Salt-Eels” is gone: its case is already closed" (R2[56], R2[65], R2[111]).
22. Gold: 349 (run 1) and 494 (run 2) were never spendable. No shop or other use appeared.

## Turns where one choice was plainly the only one

- Only one legal action ("Work an empty course"): R1[60], R1[61], R1[62], R1[69], R1[70], R1[75], R1[76]. That is seven of run 1's 51 turns.
- One free block, so one card to lay: R2[17] (Set a Prop), R2[21] and R2[23] (Brace; rime froze 4 and 5), R1[26] (Brace).
- One obvious kill: R1[4] (Pick the 1-HP wolf), R1[20] (Mattock the 8-HP Stone, face frozen), R1[33] (Burst the Vein between the spikes), R1[40] (Mattock to close the Tor), R2[93] (Topple the last eel).
- Every Fell fight's first hand dealt the two built things, so turn 1 was the same move each time: lay the wall and the light (R1[1], R1[10], R2[1], R2[27], R2[32]).

## Rules I read twice

- "Work: endTurn:<card>@<block>,... left to right, blocks counted from 0", beside a course and actions list numbered from 1.
- Struck Lode: "one ore is shaken loose into the pack ... Its ring is that ore falling." ("the pack" and "ring" are not used anywhere else.)
- Light the Room: "Rings." (never defined). Temper: "every edge to the right" ("edge" never defined).
- The noise gauge "o.." with "noise level N", and what carries between fights.
- "Starving Wolf: you take 10: 10 taken before Block, 0 into Block, 0 off your HP" when the wall took all of it.
- "Incoming: 18, 3 after Block" with Block 0: it counts the wall and its next mend.
- Topple's "every drystone wall": do Raise the Folds count? They do not (R2[68]).
- The seam's "#3, #2 reach it" when the face was under the Lampstone (R1[10]).
- "just in, does not act this turn (rule 54); next turn: “Bite 12” does nothing now: it will not live to act (rule 155)" (R2[53]).
- Two notes with the same words, "each hit deals 1 more a stack", one for Rise and one for Ravenous, neither naming its status (R2[43]).

## The forks: which arm my play favours, and the turns that show it

The job's numbers (jobs/T5/r1/p0) were read before play. Each fork's measure is the job's; this section adds play.

| Fork | My play favours | Turns that show it |
|---|---|---|
| fell-turn | **fell-five-blocks**, and keep **as-decided** for the flat wall and the first hand | With 4 blocks, laying the two dealt built things left two free blocks, one of them the face. The rest of the fight had one real hit a turn (R1[2]-R1[6]). With Set a Prop making 5 blocks, order mattered every turn (R2[11]: Read the Grain before a Mattock made it 26; R2[39]: Swing Through before the wall doubled its mend-hit; R2[37]-R2[41]). The flat wall standing again was most of the wall's value: it stood again 20+ times in run 2 and took 15-24 a turn (R2[17]-R2[23]). "Leaves" would discard the Drystone after its first big hit. Job: five blocks raises free blocks 2.54 to 3.75 at flat order (14.7% vs 13.6%) and budget (37.5% vs 38.0%). No arm comes near 44.8% or under 8%. |
| fell-light | **lamp-free** | The light was worth a whole enemy turn in every several-foe Fell fight: 1-2 wolves lost their first move, and 0 HP were lost on turn 1 (R1[1], R1[10], R2[1], R2[27]). Its cost was the block: it held the face and stopped a dig (R1[10]-R1[15]), or held a block for nothing against a foe that is not a night thing (R2[18]). Job: only lamp-free lowers HP lost below both controls (11.86 against 13.05 and 12.78), with the light laid in 64.7% of fights. |
| spike-bill | **ring-and-a-half** for the Fell. The fork's Fell-only population misses where the bill bites. | On the Fell, Light the Room and the Folds paid nothing: every fight ended before the woken arrived ("never came" 8 and 10 times). In Acts 2-3 the act's noise carries, and three ringing spikes woke an eel almost every Work (80, 95, 110, then 155, 170, 185 HP). That killed run 1 (R1[73]-R1[76]) and kept Maren's fight going 3 turns past her death (R2[90]-R2[93]). Job: fold and lightroom bills are below zero in every arm, so no arm holds for all four spikes. |
| walls | no play evidence between the arms | Walls-first (as decided) made the wall take hits before the Brace every time (R1[2]). Mason fights stayed short (R2: 3-9 turns). Job: walls built in the same share of fights in both arms; guard-first leaves a wall standing more (47% vs 37%). |
| won-fight | the arm that waits (ask T4-won-fight) | A dig on the winning turn is close to impossible, because the face fires last (R1[45]). The free dig I did find is the turn before the win: the stir is told for "a turn or two", and the fight ends first (R1[5]-R1[6], R2[10]-R2[12], R2[22]-R2[24], R2[28]-R2[29]). The job's 9.2% counts only same-turn digs. |
| seam-pay | **as-decided** (flat in play) | A Mattock took each seam whole in one Work (R1[5], R1[30], R2[1], R2[51], R2[59], R2[98]); part digs came only from a lone Pick (R1[19], R2[22]). |
| course-length | **as-decided** (5 in the Salt, 6 in the Hall) | At 5 blocks with four built things, the course filled by turn 2 or 3 and the hand went dead (R1[59]-R1[62], R1[74]-R1[76]). At 6-8 blocks there was room for a Pail or a Brace when it mattered (R2[51], R2[87]). Job: as-decided is better on both measures in the Salt (budget 1.7% vs 2.0%; order 14.6% vs 9.7%) and the Hall. |
| draw | **as-decided** | The blocks bound every turn: no turn was short of cards. The hand ran to 10 cards with 3 free blocks (R2[96]-R2[110]), so most of each hand was discarded unseen in play. Fixed five would cut those dead cards on long courses. |
| dig-price | **as-decided** price; the forge's timing is the larger lever | A strong player both takes and refuses the dig. I refused it when a big arrival loomed (R2[78], R2[97]) and took it on quiet turns (R2[1], R2[37], R2[51]). An 8-ore dig moved noise from level 2 to 6 (R2[98]). The forge opened only on days 2-4 of each act, so about a third of my ore waited a whole act (finding F2). The wall's ladder held its jump: 10/5, 16/8, 24/12, then 48/24 at roots-metal (R2[101]). |

Promises play broke: a raise on a spike or a Pail buys nothing visible (R1[47]-R1[48], R2[48]-R2[49]). The forge cannot be reached between an act's last fights (F2). On the Fell the spike's bill is never paid, because the noise only bites in later acts.

## Defects and findings for the fixer (worst first)

None of these has a regression test: this seat changes no code (brief, "Paths"). Each needs one from whoever fixes it (P7).

- **F1 (5).** Hit words are hidden. "Lunge", "Thrust", "Reach" and "Grasp" pass every wall, "Thrash" and "Break" take wall health at double, and "Frost Grind" and "Breath of Rime" freeze blocks. The intent line shows only name and number, against the wall's "Hits on you strike walls first". Run 1 died to it (R1[76]); run 2 lost 31 HP in one turn to it (R2[113]). Verified after play: `games/delve/mechanics/course/index.ts` `beforeBlock` passes `reach` hits past walls, and `batter` multiplies the wall's share.
- **F2 (4).** The forge is unreachable when it matters. On a forced day the raises are listed but refused (R1[28], R2[30]). No board day falls after the midpoint, after the boss, or between acts (R1[34], R1[41], R2[35], R2[42], R2[94]). Already asked: T5-hub-days.
- **F3 (4).** The Work turn cannot be played from the actions list. It offers one card per Work; several cards need the key form with 0-based blocks and `#` numbers, while the screen numbers blocks from 1 (R1[0]). A refused key says only "rejected by the game: illegal", with no reason (R2 rejects before [2], [74] and [115]). The Work line is the module's (`games/delve/mechanics/course/words.ts`).
- **F4 (4).** A raise on Light the Room, Struck Lode, Raise the Fold's spike part or Pail of Daylight changes no number, and the raised Light hit the same as the plain one (R1[47]-R1[48], R1[53]; R2[48]-R2[49]). Either the tier does nothing for these cards, or what it does is never shown.
- **F5 (3).** Card width is never shown, on rewards or in hand (R1[6], R1[10]).
- **F6 (3).** The seam's material gate is unexplained. "#N reach it" lists cards whose tier can dig this metal (`tiers.ts` `reachesSeam`). A slate Pick on the Salt's face hits instead of digging, and nothing says why (R2[46], R2[70]).
- **F7 (3).** An elite promises "a relic" that never comes, because the pack has no relics (R1[27], R2[24]). Already asked: T5-board-words.
- **F8 (3).** No front page or manual exists for a first-timer to read. W1 makes it later, but this lens cannot be met until then.
- **F9 (2).** Night things are not marked. Pail of Daylight and the Lampstone's shying silently do nothing on other foes (R2[18], R2[103]).
- **F10 (2).** The first game's lead board shows through: "Hints: boot.", "(red pencil)", "Cold: vanishes" and "days off". Day 5 is called day 10 or day 11 (R1[28], R1[71]). Already asked: T5-board-words, T5-must-follow. Against LN3 and LN8.
- **F11 (2).** "The last of them are in" is printed while a foe stirs (R1[30], the screen after R2[2]). The noise's carry between fights is never stated (R1[27]-R1[29]).
- **F12 (2).** Leads for closed cases are listed and cannot be followed (R2[56], R2[111]).
- **F13 (2).** Gold has no use; 349 and 494 went unspent.
- **F14 (1).** Marks disagree: "Drystone Wall++" and "Mattock+++" in the actions list against "+" in hand; a raised and a plain Pick both read "Pick+" (ask T4-tier-word is open). Two notes read "each hit deals 1 more a stack" for different statuses (R2[43]). One raise reads "Raise Raise the Fold #14".

## What felt strong, what felt flat

Strong:
- The row going off. In R1[33], Struck Lode's ore fed Burst the Vein and then Light the Room, killing a boss and two wolves in one Work. In R2[93], three walls mended and hit for 73, 80 and 75, then Topple threw the Drystone Wall (312 health and its mend) for 392.
- The Fold engine grows with no top. From R2[52] to R2[110] the walls hit 17, then 50, then 112 a time.
- Pail of Daylight with Swing Through stoned everything for a turn: 61 incoming became 0 (R2[51]).
- The light turning a several-foe Fell fight's first turn into a free turn.

Flat:
- Turn 1 on the Fell is the same move every fight.
- A full course: seven turns of run 1 had one action.
- Single-foe fights with the Lampstone already down.
- Acts 2-3 fights that run on after their boss died, because the spikes' rings keep waking bigger foes.

## Gate (by hand): "each fork has a named measure and direction; at most two forks stay open"

That judgment is the referee's. This report gives, for every one of the nine forks in `yard/games/delve/bible/forks.json`, the arm my play favours, with turns (section above). On play alone I would leave **won-fight** open, since its second arm waits on ask T4-won-fight. I would also leave **spike-bill** open, since no arm holds for all four spikes on the Fell and the bill is paid only in Acts 2-3. Every other fork has a pick above.

## Done and open

Done: two whole runs on Hard (one lost in Act 2, one in Act 3), each turn logged with its reason, the job read first, and every fork given a play-backed arm. Findings F1-F14 are filed above. Asks T5-hub-days, T5-must-follow and T5-board-words, filed by other seats this round, already cover F2, F7 and F10, so I added no asks.

Open: F1-F14 for the fixer, each without a regression test, since this seat writes no code. No run was won, so the Act 3 boss and the ending were not seen. The first-timer lens was read against screens only, because no front page exists.
