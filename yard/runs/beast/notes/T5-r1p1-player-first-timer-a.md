# T5 r1 p1: player-first-timer-a, notes

Seat: a first-timer who has read only the front page. Game: beast (Everybody Back In), the draft pack, Hard, through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`).

Late notes read at start: LN6 to LN40 (35 rows).

## Setup

- No wiki is named in `game.json`, so the front page is the manual's first page (A7.md: "the manual's first page until there is a wiki"). `pnpm wiki:manual --game beast` builds it; its first page, "Before you start", is 45 words: "You play the Beast. You start with: 70 nerve (also your maximum), 20 gold and 10 cards: 4 Surprise!, 2 Put Up Bars, 2 Lean on It, Duck, Hello, Everybody!. On Hard the deck also holds Dead Air." That is all I read before play. It says nothing of the pen, the door, Fright, nerve, Loud or the dare.
- Note: `pnpm wiki:manual` wrote its output to the lane's `yard/packages/wiki/dist/manual.md` (gitignored build output); I copied it to my scratch folder and read only its first section.
- Seeds: dev pool, index 700 (1004903) and 701 (1004910). Hard.
- Session folders live in my scratch folder: `yard-trunk-lanes/beast/scratch/T5/r1/p1/player-first-timer-a/run-<seed>/`.
- Order: the first fight of run 1 is played blind (front page and screens only), so its surprises are a first-timer's. Then I read the job's numbers and `forks.json`, and play on.

## Play log

### Run 1 (seed 1004903, Hard). Fight 1: Hall Moths (three moths, nerve 8, push 6). Played blind.

- [1] Surprise! on Moth 1, to see what Fright does. The log says "Hall Moth 1 loses 5 to Bleeding." and "loses 1 to Bleeding" on all three: Loud 1 frightens every loose thing by 1, the target included. The enemy line shows "nerve 2/8" while the pen line shows "Fright 6 of nerve 8": one number told two ways.
- [2]-[3] Put Up Bars, then a second Surprise! on Moth 1. Fright 13 of nerve 8, "5 past it; pushes 11". I did not know a scare past the nerve adds to the push. The moth also took "Riled 3" and its Batter rose from 3 to 6.
- [4]-[6] Lean on It, Duck (Block 11), shut the door. "The pen bursts, and the thing in it gets out." Moth 1 "mends 4": its Fright fell from 13 to 4. The 8 bars were gone. Lost 5 nerve.
- [7]-[10] Turn 2. Lean on It, Put Up Bars (8 bars), Surprise! on Moth 2 to 10 Fright: push 8 against 8 bars, "it holds". Shut: "The door shuts on one: Hall Moth 2." Kept Surprise! and Hello, Everybody! unplayed: either would have sent the other two in and burst the pen. Lost 5.
- [11]-[14] Turn 3. Nothing I could play caged one moth without bursting (Fright 6 and 5, every scare 6 on the target and 1 on the rest). Played Lean on It x2 and Put Up Bars, held the empty pen. The 10 bars stayed into turn 4 (no line says bars carry).
- [15]-[17] Turn 4. Put Up Bars took Moth 1 to exactly 8; Duck; held the door with Moth 1 inside (push 6, 16 bars). At turn 5: "Hall Moth 1 rattles 1 bar off the pen." "Day one." and Moth 3 "loses 1 to Bleeding" with no card played (a rattle frightens the loose ones?).
- [18]-[20] Turn 5. Put Up Bars and Hello, Everybody! hit only the loose Moth 3 (a thing in the pen takes no Loud). Push 17 against 21. Shut on two. "Fight won on turn 5. +5 gold" (1 + 4: a cell pays its head count squared, I guess). Then "+0 gold, 25 in all."
- Fight: 10 nerve lost (70 to 60), 5 turns. Pot and Hype stayed 0 the whole fight; nothing told me what fills them.

First-timer surprises, fight 1 (front page said nothing of any of this):
1. "loses 5 to Bleeding" for a scare (every scare and Loud, all fight).
2. A scare past the nerve adds to the push ("pushes 11") and Riles the thing (Batter 3 to 6). Over-scaring is the main way to lose a pen, and no card says so.
3. A burst empties the bars and the thing "mends 4".
4. Bars stay while the door is held; nothing says so.
5. A thing in the pen rattles a bar off at the turn's start and the door chalks a day; a loose moth lost 1 nerve at the same time with no line saying why.
6. Loud skips things in the pen.
7. The hand has no energy: I could play every card, and the limit is the pen, not a cost.
8. "+0 gold" line after the fight.

### After fight 1: read the job and forks.json

Read `forks.json` (seven forks: hundred-days, burst, strain, rattle, dare, megaphone, hidden) and the job's numbers in `run/jobs/T5/r1/p0/`. I did not read the synthesis. From here my play is no longer blind to the fork names; surprises below still count only what the screens told me.

Job numbers, the lines I play against:
- hundred-days: as-given locks 1%/14%/6% of fights (acts 1/2/3), tally changes the line 1%/12%/6%; count-up changes it 18%/38%/29%. Same wins and health. Owner's pick.
- burst: as-decided gap greedy-to-reference 3.1 health, burst twice 0; braver 3.5, 0; stays 5.6, burst twice 1.1% (reference), and the days deck 17.8 gap with 5.6% burst twice.
- strain: as-decided keeps a card in hand on 74% of turns; plays-everything clears 0 acts, greedy 51%. strain-lower 66%, everything 6%, greedy 86%. strain-higher 82% (over the four-fifths top), greedy 19%. Size: plain deck loses fights a route deck wins only 1 of 160 at act 2 on as-decided.
- rattle: door held 11% of the turns it could be (under the fifth floor) on every arm; held 0 on starter, plain, pot, hype; 44% on the days deck. Class spread 0.17 / 0.16 / 0.18.
- dare: as-decided dares won 95%, forfeits 0.6 a fight, health 62.3 against 63.1 plain, cards +0.15. two-for-cards dares won 59%, forfeits 3.8 a fight, health -17.7.
- megaphone: as-decided Hype deck bursts 0.05 a fight, route growth 0.77; nearest bursts 1.2 a fight, won 41%, growth 0.18.
- hidden: 26% of intents hidden; hiders found before acting 35% on both arms (the measure is the same on 'none').

### Run 1, reward after fight 1

Choice: You Haven't Heard the Prize! (frighten by the pot plus 2; pot never moved in fight 1), Steel Bars (10 bars, Loud 2), Room for One More (5 bars, frighten 4, Loud 1). Took Steel Bars: bars were what stopped me caging two at once on turns 2 to 4.

### Run 1, fights 2 to 6 (Act 1, days 2 to 6)

- [22]-[28] 2c The Laundry, three moths. Turn 1 I played every card (Steel Bars, Put Up Bars x2, Lean on It, Hello, Everybody!): Loud 8 took each moth to exactly 8, push 18 against 24 bars. Shut on three, won on turn 1, no loss. +9 gold. This is the plain play: play every card. Took Everybody Back In (rare chain card) over Found You! and Lights Out.
- [30]-[40] 3c Two Chairs (two chairs nerve 8, a Euclid Night Guard nerve 14). Hand is now 7 (deck 13): the hand grows with the deck, which the front page never says. Turn 1: Everybody Back In, Put Up Bars x2, Steel Bars, Surprise! on Chair 1, Duck. Chair 1 ran in at 11 and its chain frightened Chair 2 to 8, which ran in too; the guard took 2 then 4. Held on two (13 against 22). Turn 2: two rattles took a bar each, "Day two.", and frightened the guard 2 to exactly 14. Lean on It x2, shut on three. Won turn 2, no loss. Took Squeeze In over Take Cover and Hype Man (nothing says what Hype does).
- [42]-[49] 4d Unknown "The Tenant": the scene is a man reading the paper in his cell; the fight is one Hall Moth. Turn 1 frightened it to 7 (no card gives exactly 1 more without overshooting the 8 bars), held the empty pen. Turn 2 Put Up Bars to exactly 8, shut. +1 gold. Took Last to Leave (a dare).
- [50]-[56] 5d Unknown "One Wish": Drain Hands (Euclid, nerve 10, push 7). Put Up Bars, Lean on It x2 (10 bars), Surprise! x2: Fright 13, push 10 against 10, "it holds". Shut, won turn 1. Took Read Me the Rules.
- [57]-[71] 6a The Night Shift's Lockers (chair, Drain Hands, moth). Turn 1: Read Me the Rules, bars to 16, Surprise! on chair and moth: both in at 13 against 16. Held. Turn 2: the two rattles frightened Drain Hands 2. Squeeze In (10 bars for two in the pen), Steel Bars, Last to Leave (dare: "the door shuts on one by the end of next turn. Won, it pays 5 gold. Lost, a forfeit of 7."), Hello: in, 23 against 44. Shut on three: "Dare won: 5 gold." Won turn 2, no loss. Took Lights Out.
- Act 1 so far: 6 fights, 10 nerve lost, all in fight 1 while learning. Every fight after the first was won by turn 2.

Surprises, fights 2 to 6:
9. The hand is half the deck: 6 at 11 cards, 7 at 13, 8 at 15. Not on the front page or any screen.
10. A rattle frightens every loose thing by 1 for each thing rattling (the guard took 2 from two rattles, [37]); the log line only says "Drain Hands loses 2 to Bleeding."
11. A thing in the pen still shows an intent ("Ram 6 (counts its Riled 3 by then)") that it can only use if the pen bursts.
12. The dare's "the door shuts on one" was met by a door shutting on three on the turn I played it; the forfeit "of 7" names no unit.
13. Unknown stops 4d and 5d were both plain fights; the map gives the scene's title only once taken.
14. "The Tenant" scene is a man in his cell, and the fight is a Hall Moth.
15. The map's "Ahead:" line says "Fight, 0 gold and a card", but fights paid 9, 9, 1, 1, 9 (+5 dare).
16. "Night Guard 3" on the pen line and "Night Guard" on the enemy line; "Hall Moth 1" in the pen and "Hall Moth" in the enemy line for a lone moth.

### Run 1, fights 7 to 11 and the end (Act 1, days 7 to 12)

- [73]-[91] 7a Hard fight "The Hall Monitor" (Keter, nerve 38, push 21) with a Night Guard. Turn 1: Read Me the Rules, Everybody Back In, Put Up Bars, Lights Out, Lean on It x2, Last to Leave, Surprise! on the guard and two on the Monitor: guard in at 15 (push 9 against 20), held; the Monitor at 20 (+2 from the chain). Turn 2: the guard (Euclid) rattled 2 bars off, Monitor +1. Steel Bars, Put Up Bars, a second Last to Leave, two Surprise! on the Monitor: Fright exactly 38, push 30 against 44. Shut on two. Both dares won (+5, +5), won turn 2, no loss. Relic choice: "Stunt Mat: " and "Mixed Bag: ", both with no words. Took Stunt Mat; its only words ever shown were in fights: "The Stunt Mat takes the first forfeit this fight." Took Found You!.
- [93]-[102] 8a "A Thousand Crates": Office Chair's intent hidden ("intent hidden"; Incoming "and what the hidden intents bring"). A Surprise! aimed at it showed "Roll Into 4". Then Last to Leave, Lights Out, Put Up Bars x2, Steel Bars, Lean on It x2: 27 against 36, shut on three on turn 1. Dare won. Took I Bet I Can (dare: shut on two, Loud 6).
- [104] 9a Shop. The arrival line: "A Thousand Eyes, loose ahead: the Hard fight beast_eyes was walked past, and its thing is loose ahead (story 6.2)". An id and a document's section number on the player's screen. Nothing from "A Thousand Eyes" was ever met after it. Shop has cards and removal, no relics. Bought Everybody Back In (30), A Prize Nobody Asked For (10, "Put 5 in the pot"), Turn It Up (10, "Gain 3 Hype"). Dead Air is not on the removal list (its words say so).
- [108]-[124] 10a Guard post "Cell Nine" (Rat Swarm Euclid 19/push 11, Drain Hands, moth). Turn 1: pot 5 (A Prize Nobody Asked For), bars 18, Drain Hands and moth in at 16, held. Turn 2: rattles 3 (Drain Hands 2, moth 1) gave the swarm 2 and chalked 3 days ("Day three."). Turn It Up (Hype 3: nothing changed that I could see), Squeeze In (10 bars), Steel Bars, Put Up Bars, Lean on It, I Bet I Can: swarm 21, push 29 against 43. Shut on three, two dares won (+5, +10), lost 1 nerve. Took Megaphone.
- [126]-[127] 11a Read: upgrade one card. I Bet I Can+ reads exactly as I Bet I Can. Upgraded Everybody Back In.
- [127]-[175] 12a Boss "The Counting Man" (Keter, nerve 75, push 38) with two moths.
  - Turn 1: Megaphone, A Prize Nobody Asked For (pot 5), Put Up Bars x2, Steel Bars, Hello, Lean on It x2, Duck, Last to Leave, Surprise! x2 on the boss. Moths in at 20 against 36, held. Boss 22.
  - Turn 2: Turn It Up (Hype 3), Found You! on the boss with the Megaphone (3 + 9 + 2), Surprise! x2, Lights Out, both Everybody Back In, Squeeze In, I Bet I Can, Lean on It, Duck. I stopped the boss at 71 of 75 so it would not run in. The forecast then said: "Fright 71 of nerve 75; pushes 34; comes in at the press for the prize, taking 4." and "the push will be 54 against 46 bars: it bursts." The pot pulls a thing in when the gap is no more than the pot, and nothing before this line had said so. No card left; both doors burst. [153]: all three got out, the moths "mend 4" and Riled 4, the boss "mends 38, to 38" and Riled 5; I took 15 + 8 + 8 (59 to 39). "Dare lost: a forfeit of 7 lands at the start of next turn." The Stunt Mat took it.
  - The second Everybody Back In did not add: the "For now" line kept only "3 for each thing in the pen", and the chain gave 3 and 6.
  - Turn 3: Read Me the Rules drew 2 but the log told one ("You draw Put Up Bars." then the shuffle line; I Bet I Can came too, unsaid). Hello, Steel Bars, Put Up Bars x2, Lean on It: moths in at 23 against 24, shut on two; the I Bet I Can dare won (+10). The chain took the boss to 54. Took 3.
  - Turn 4: no way to 37 bars in one turn, so I piled 18 bars in an empty held pen and kept the boss at 61, Hype 6. Took 7 ("Ready or Not 18").
  - Turn 5: A Prize Nobody Asked For (pot 6), Steel Bars, Put Up Bars, Lean on It, Hello: boss 69, "comes in at the press for the prize, taking 6", push 32 against 36. Last to Leave, shut. Two dares won. "The run is won." (29/70 nerve, 86 gold, 12 cells).
- The draft pack's run is Act 1 alone: the boss's win ends the run.
- Run 1 totals: 10 fights won, 41 nerve lost (10 in fight 1, 30 in the boss fight, 1 at Cell Nine). Every other fight 0. Pen bursts: 2 (fight 1 turn 1, boss turn 2). Doors held 10 turns, shut 13 times. Dares: 9 won, 1 lost (forfeit taken by the Stunt Mat).

Surprises, fights 7 to 12:
17. Both relic offers have no words ("Stunt Mat: ", "Mixed Bag: "); `show --all` lists "Stunt Mat: " too.
18. The shop's arrival line leaks an id and a section number ("beast_eyes", "(story 6.2)").
19. The pot pulls a thing in "for the prize" once its Fright is within the pot of its nerve, and that thing pushes less by what it takes. Nothing tells this before the forecast line, and it burst the boss fight.
20. A second copy of Everybody Back In adds nothing; the card says "For the rest of the fight", not "does not stack".
21. Hype did nothing on its own; it only feeds the Megaphone. The screen shows "Hype: 0" every fight from fight 1.
22. Read Me the Rules' second card, drawn after the shuffle, is not told.
23. "3 stops are unknown until reached" with no unknown stop left ahead (row 11, [125]).
24. I Bet I Can+ reads the same as I Bet I Can at the Read.
25. Act 1's boss won ends the run ("The run is won."): the map gave no sign that the run is one act.

### Between runs: read synthesis section 15 (the forks' arms in words)

burst as decided = half its nerve and a harder hit that turn (what I met at [6] and [153]: "mends 4, to 4", "mends 38, to 38", Riled 4 and 5). rattle as decided = 1, 2, 4 by class (moth 1, guard and Drain Hands 2; I met no held Keter). hundred-days as given = the lock at 100; count-up = a bar every ten days. megaphone as decided = aimed cards only; nearest = any card at the nearest thing. dare as decided = a bet by card paid in prize money; two-for-cards = two shut in for every dare, paid in two cards. hidden as decided = a hider found by an aimed card; none = nothing hidden.

Run 2 plan: seed 1004910, Hard. Take the days cards (Tally, A Week Goes By) when offered, to reach the hundred days; take Hard fights; take Hype and pot cards; try a turn of "play every card" in each fight before choosing to hold back, and count where it fails.

### Run 2 (seed 1004910, Hard), fights 1 to 5

- [1]-[24] 1a "The Drain" (two Drain Hands nerve 10 push 7, a moth). Turn 1: Put Up Bars and one Surprise! on each: moth in at 9 (push 7 against 8), both Drain Hands at 9, one short. Held. [7] turn 2: the moth's rattle frightened both Drain Hands 1, to exactly 10: both forced in at the press, 21 against 7 bars, and my hand (5 cards; the draw pile ran out and the turn's draw does not shuffle) held 8 more bars. "it bursts" with no way out. [9]: each mended half its nerve and took Riled of half its nerve (moth 4, Drain Hands 5): "you take 10", "you take 10", "you take 8". 70 to 47. Turns 3 to 6: shut the moth alone, then piled 2 quiet bars a turn (Lean on It) in an empty held pen, and on turn 6 two Put Up Bars took both Drain Hands to exactly 10, 14 against 20. Won turn 6, 27 nerve lost. Took Megaphone.
- [26]-[31] 2c Unknown "The Tenant" (a moth): Put Up Bars, Lean on It, Megaphone (for its Loud 1), Surprise!: exactly 8. Won turn 1. Took Found You!.
- [33]-[51] 3a "The Coat Rack" (chair, two moths; the chair's intent hidden from turn 2 on). The starter has 16 bars a cycle and only Lean on It's 2 are quiet. Turn 1 Hello to 4 each, held empty. Turn 2 moth 2 in alone, others kept at 6 so the rattle would not force them. Turn 3 the rattle took them to 7; one Put Up Bars would have sent both in at 20 against 17, so I shut on the moth alone. Turn 4 Lean on It only, held empty. Turn 5 Put Up Bars x2: both in, 13 against 16. Won turn 5, 8 lost. The hidden chair was never found; its hits were all blocked.
- [53] 4b Stores: "Crowd Pleaser: " with no words. Took it. In fights it says "At the start of next turn every loose thing takes 2 Fright from Crowd Pleaser." and later "takes 1 Fright"; I never learned why the number changed.
- [55]-[58] 5b Shop: bought Last to Leave, Hold the Door ("Nothing rattles this turn"), A Week Goes By ("Chalk 7 days on the door while someone is behind it"). Gold 1.
- [59]-[73] 6a The Night Shift's Lockers. Turn 1: Last to Leave x2, Hold the Door, Put Up Bars, Lean on It, Duck, a Surprise! each on chair and moth: both exactly 8, 11 against 33. Held. Turn 2: Crowd Pleaser 2 to Drain Hands. A Week Goes By chalked 7 days. Lean on It, Put Up Bars, Hello: 20 against 43, shut on three. Two dares won. Took Jump Cut ("Double the days on the door while someone is behind it").
- [75]-[92] 7b Hard fight "The Thing with a Thousand Eyes" (Keter 32 push 18, a moth). Turn 1: Found You! and Surprise! on the Eyes, Surprise! on the moth, Megaphone (Hype 0, so only its Loud), Lean on It, Last to Leave, Duck, A Week Goes By (no one behind the door, so no days): moth in, held; Eyes 19. Turn 2 (Crowd Pleaser 1, rattle 1): Last to Leave, Hold the Door, Lean on It, Put Up Bars x2, Hello, Surprise!: Eyes 33, 27 against 42. Shut. Two dares won, no loss. Relic: "Stunt Mat: " or "The Bullhorn: ", both wordless; took The Bullhorn. Took Last to Leave.
- Run 2 after 7 stops: 35/70 nerve, 6 fights won. The 35 lost came in fights 1 and 3, both with the starter's bars.

Surprises, run 2:
26. A held thing's rattle at the turn's start can push loose things onto their nerve, so they run in at that turn's press. The forecast before I held showed only this press; it did not say the rattle would force them in next turn. Cost 23 nerve at [9].
27. The turn's draw stops when the draw pile runs out and does not shuffle the discard in (hands of 5 at [7] and [38]), while Read Me the Rules does shuffle mid-draw.
28. Crowd Pleaser frightened 2, then 1, with no words to say what it counts.
29. "Drain Hands takes 2 (not an attack)." and "Drain Hands loses 2 to Bleeding." for one Crowd Pleaser hit.

### Run 2, fights 6 to 8 and the end

- [95] 8c Rest: heal 21 (35 to 56). Arrival line again leaks "the Hard fight beast_monitor was walked past ... (story 6.2)". Nothing "loose ahead" was met in either run.
- [96]-[113] 9b Hard fight "Side by Side" (two Rat Swarms, Euclid 19 push 11). Turn 1: Hello, Megaphone, Found You! on swarm 1, Surprise! on swarm 2, Last to Leave x2, A Week Goes By, Lean on It: 17 and 13, held empty with 24 bars (lost 9). Turn 2: Crowd Pleaser 2 took swarm 1 to exactly 19. Put Up Bars x2, Hold the Door, Lean on It, Last to Leave, Duck, Surprise! on swarm 2: 29 against 53, shut. Three dares won. Relic choice "The Biscuit Tin: " or "The Old Padlock: ", both wordless; took The Old Padlock. Took Day One Hundred.
- [114]-[133] 10a "Cell Nine". Turn 1: moth and Drain Hands in (15 against 41), held; Hold the Door's "Nothing rattles this turn" stopped the next turn's rattles, so no days were chalked. Turn 2: Day One Hundred at 0 days did nothing and printed nothing ([127]); Hello, Found You!: swarm in, 31 against 53, shut. Three dares won; 3 nerve lost. Took Hype Man. [135] Rest (44 to 65).
- [136]-[162] 12a Boss "The Counting Man". Turn 1: Hello, Jump Cut, Surprise! on each moth, Last to Leave x2, Hold the Door, Lean on It x2, A Week Goes By, Duck: moths in at 20 against 31, held. Turn 2: the two dares were due this turn, so I shut on the two moths instead of holding for a cell of three (the dare's cost, felt). Before the shut: Hype Man ("Gain 5 Hype"; the screen then read Hype 10, with no line saying why: The Bullhorn, I guess), Megaphone, then Found You! and Surprise! x2 aimed at the boss, each +10 from the Megaphone: the boss went from 11 to 70 in one turn ([148]-[152]). Turn 3: the pen still held 43 bars after the shut (in run 1 a shut emptied it: The Old Padlock, I guess, wordless). Put Up Bars and Hello: exactly 75, push 38 against 73. Shut. "The run is won." 58/70.
- Run 2 totals: 8 fights won; 54 nerve lost (27, 0, 8, 0, 0, 9, 3, 7); two rests healed 42. One burst. Dares 14 won, 0 lost.

### Replay

`pnpm play:session replay` fails on both runs at line 2 ("the state before it hashes to ..., but the log recorded ..."), and so do `summary`, `turns` and `check`. A probe in my scratch folder (hash-probe.ts) shows core `step` changes the state it is given: `screen.enc.turnState.out` gains the played card (engine/encounter.ts:323 pushes; engine/clone.ts:89 does not copy `out`). Beast sets `playedStaysOut`; delve does not, and a two-call delve run replays clean. Another T5 seat had already filed this as ask T5-out-shared; I filed nothing new. My counts below come from the logs' lines, not from `summary`.

### Counts (count.py over the logs)

Run 1: 175 lines; shut 13, held 10; 2 bursts; 12 shuts that caged; 9 dares won, 1 lost; 2 "comes in for the prize". Run 2: 162 lines; held 11, shut 12; 1 burst; 11 shuts that caged; 14 dares won.
Held with something in or running in, against shuts: run 1 7 of 20, run 2 6 of 18. Empty holds to pile bars: run 1 3, run 2 5.

Surprises, run 2 end:
30. Day One Hundred at 0 days: no line at all.
31. Hype Man's "Gain 5 Hype" gave Hype 10, unsaid.
32. A shut that kept 43 bars in the pen (run 1's shuts emptied it), unsaid.
33. Hold the Door's "this turn" covers the rattles at the start of the next turn.

### End

Report written to `run/results/T5/r1/p1/player-first-timer-a.md`. Late notes re-read before finishing: LN6 to LN40, unchanged (35 rows). No ask filed: the replay defect is T5-out-shared and the arm gap is T5-armplay, both filed by other T5 seats.
