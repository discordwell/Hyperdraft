# His runs of The Buried Sun, read for balance

The owner played The Buried Sun on Hard on 2026-12-10, from 00:00 to 02:49 UTC. He asked: "I'm curious to see what you find from the balance." This note reads his five recorded runs fight by fight. It then plays his seeds with the strongest player the harness has. It answers five questions from his own play: what decided each run, where the game is already solved and by what, what he never took or used, where a fight was decided before it started, and what hidden intent did.

**Measured on.** His five run logs, the files in `yard/playtests/runlogs` whose head names `delve`. All five are Hard, as decided, content `bcb6d3d98d2a7de2`. Runs 1 to 4 ran on build `2e351b61` and run 5 on `3842eef2`, under a new player id. All five replay through this build with 0 refused. Every number about his play comes from replaying his own actions on the game's engine. The bots played his five seeds on Hard, one deterministic run per seed and setting. Five runs and five seeds give hints, not findings. Where a number has a wider base, the base is named.

## The table

| Run | Seed | Result | Fights won | Works | His own time | HP lost in fights (Act 1 / 2 / 3) | What ended it | The choice that led there | Strongest bot on this seed |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 361977190 | lost at The Great Tor, Act 1 boss, Work 4 | 5 | 16 | 19 min | 137 | Hail 13×2 at 5 HP. He laid Swing Through and Pick. Swing Through and Drive Home in the same blocks fell the Tor and keep him at 5 HP. 11 of the 37 rows his hand allowed leave him standing. | Fight 1 cost 58 HP: no wall stood in any of its 4 Works, and wolf snaps took 18. He met the Tor at 37 HP, and its opening Slam (26, which no row in his hand stopped) left him one mistake of margin. | died in fight 1 (the bot lays nothing that hits for 9 Works) |
| 2 | 545695726 | lost at Watch on the Shelf, Act 2, Work 2 | 9 | 37 | 22 min | 109 / 96 | Two Thrusts of 8×2 pass walls: 32 damage at 32 HP. He laid Swing Through and Pick, which fell Watch 1 and leave him at 16. He lifted that row and laid a Drystone Wall and Pick, which a reach passes. Swing Through and Pick was the only one of 50 rows that survives. | Nothing earlier forced it. Work 1 drew no wall, so every one of the 3,620 possible rows ends at 32 HP. The Watch is Act 2's midpoint, which every run must fight. | won this fight at 70→54; died at Maren, fight 12 |
| 3 | 2443828041 | lost at Two Cage-Tenders, Act 3 elite, Work 1 | 14 | 58 | 25 min | 64 / 60 / 86 | Two hidden Hammers (batter 19 each) at 15 HP. 2,383 of the 28,961 possible rows survive; the best leaves 11 HP. | The Hall's first two fights cost 70 HP with every foe's intent hidden and no light laid, though a Lampstone sat in his hand in 3 of those 7 Works. He then took the elite at 15 HP. | died at Maren, fight 12 |
| 4 | 2131458393 | **won** | 18 | 67 | 33 min | 89 / 73 / 80 | Aldous Stowe (825 HP) fell in Work 3, mostly to Drive Home (512 + 576). Stowe dealt 0. | | died at Two Cage-Tenders, fight 16 |
| 5 | 3594782583 | **won** | 18 | 66 | 24 min | 60 / 91 / 84 | Stowe went from 791 to 43 HP in Work 2 and fell in Work 3. Stowe dealt 0. | | died at Maren, fight 12 |

His own time counts the time he took over each decision, without any replay he waited through. BRIEF 5.23 says he lost in Acts 1, 2 and 3 on his first three runs. He then won his fourth run, which that summary leaves out, and he won his fifth, the "one more game" he said he would play.

## What the runs say, worst first

1. **The harness cannot play this game, so no self-evaluation finds what he found.** He won 2 of 5 runs. No bot setting won any of his five seeds on Hard. The named expert lost all five by fight 11. On 40 dev seeds (dev[0..40), Hard) the expert won 0 of 40, and half its runs died in Act 1. The expert's search beam (10 rows, 120 nodes) is too narrow for the space of rows a turn can lay. A 1000/50000 beam reaches 5.9 more fights on the same 40 seeds: 95% interval 4.9 to 6.9, better on 39 seeds, worse on 0. It still wins only 2 of 40.
   - The T2 settings never took a card: 0 of 6,645 offers across five settings. Their run policy was fitted to the noir game.
   - P4, which plays each offer forward before it chooses, does take cards, and it agrees with him. It took Set a Prop on 34% of offers and Drive Home on 23% (P4 at 40/600). But its fights are played by a narrow search, and it reached fewer fights than wide T2: 11.6 against 14.1.
   - On his seeds the bots raised 0 to 7 cards a run at the forge; he raised 12 to 24. They dig little, so they have little ore to spend.
   - The strongest of them plays the starter deck to Maren and dies there.
2. **Drive Home is the solved line.** In four of his five runs, one card did 69 to 74% of all the damage he dealt: run 1 74%, run 3 69%, run 4 69%, run 5 74%. Run 2 was the exception at 37%; there he passed on a second Drive Home three times. The engine behind it is a row of tier-raisers on the left (Read the Grain, Cairn, Chisel, Temper), then Swing Through, then Drive Home on the right. Drive Home hits for its tier's number plus that number again for every card that fired before it, so the damage grows with the tier times the cards fired. At roots-metal +4 it hit Stowe for 512 and then 576. Both wins killed the final boss (825 HP) in 3 Works and lost 0 HP doing it. The single biggest Work was 1,572 damage, in Act 3. This is the "break the game a little" spike BRIEF 5.10 asks for, but nothing else in the deck comes close to it.
3. **Hidden intent in the Noon Hall costs him the most HP, and he almost never uses the answer.** In the Hall, 77% of foe-turns were hidden (99 of 128). All 250 HP he lost in the Hall came from foes whose intent was hidden. In 24 of the 40 Hall Works with a hidden intent, a Lampstone or Light the Room sat unlaid in his hand; he lost 130 HP in those Works. Across five runs he laid a light in the Hall twice, both times in run 4. On the Fell, 39% of foe-turns were hidden, and he lost 94 of 459 HP to hidden foes. In the Salt nothing is hidden. A light in the Hall holds one of six blocks for the whole fight. In one measured Work (run 4, the Heat-Hungry, Work 3, two free blocks) the best row that holds a light left 16 HP, and the best row without one left 44. In another Work (run 5, Two Cage-Tenders, Work 1) the light cost nothing, because every one of the 2,474 rows ended at 22 HP. So the answer exists, its price swings from 0 to 28 HP, and he paid it 2 times in 40 Works.
4. **Noise does not slow the strong line.** In his winning run 4, noise in Act 3 reached level 13. Its arrivals weighed up to 404 HP with 22 Rise, and he still lost 0 HP to Stowe. Most of that noise came from spikes: Struck Lode and Temper ring every Work, 61 rings in Act 2 and 75 in Act 3 of run 4. The bot keeps noise at level 2 or below; it takes no spikes and digs far less, 0 to 12 ore in Act 2 against his 24 to 36. Ore also piles up past any use. He ended runs 3, 4 and 5 holding 21, 31 and 29 salt-iron ore that the forge could no longer spend (every card it raises was already at salt-iron or above). Run 4 also ended with 35 roots-metal. Digging past what the forge can spend is pure noise.
5. **The final boss is decided before it starts.** Both wins held all four pieces of the kit: dew, song, colour and warmth. Each piece comes from one of the Hall's four leads, and Act 3 has exactly four days for leads. A run that follows all four holds the full kit; both wins did, and no Hall lead went cold in any of his runs. With the full kit, Stowe's first blow does nothing, his call brings no one, he takes no Guard, and he never mends. He dealt 0 HP in 7 Works across the two wins.
6. **Order matters in most Works, and he usually found the best one.** For each of his 219 Works with two or more cards, I Worked his same cards in every other order on the same blocks. Order changed the result in 170 of them (78%), and his order was the best in 150 (68%). His orders kept 1,132 HP more than the worst orders and 332 HP less than the best. His costliest misses repeat:
   - A hit placed before the wall. Run 4, Three Wolves, Work 1: Struck Lode fired twice into three wolves before the wall stood, and the snaps cost 36 HP. Wall first leaves 41 more HP.
   - Drive Home not placed last.
   - Swing Through placed on a weaker card.
7. **His three losses were not decided before the last Work, but three first Works were decided by the draw.** In each loss, some row in his final hand survived the turn: 11 of 37 rows in run 1, 1 of 50 in run 2 (a row he had laid and then lifted), and 2,383 of 28,961 in run 3. A hand with no wall against a big hit is decided before he lays a card:
   - Tor, Work 1, run 1: 26 HP taken whatever he laid.
   - Watch, Work 1, run 2: 28.
   - Two Cage-Tenders, Work 1, run 5: 38, the same for all 2,474 rows.
8. **Act 1 is a walk for him now, as he said.** Act 1 cost him 137 HP (dead), then 109, 64, 89 and 60. The Great Tor cost 44 (dead), then 14, 34, 0 and 8. In run 5 the Tor fell in 2 Works. The Watch on the Shelf is the fight that still taxes him: it cost 60 (his death), 16, 36 and 32 HP in runs 2 to 5. The best bot lost 28, 0, 0 and 0 there. It meets the Watches at noise level 0 to 1, against his 2 to 5, so nothing heavy arrives mid-fight. On two of the four seeds it fells a Watch in Work 1.
9. **What he never used:**
   - Undo: 0 times in 2,090 decisions. Lifting did that job instead: he lifted 390 times, 1.1 to 2.0 lifts a Work.
   - Rubble, which can never be laid.
   - Topple (offered 13 times), Sledge (12), Muffle (11), Lampstone (9), Mattock (9), Pick (8), Dazzle (8), Hone (6), Chisel (5), Burst the Vein (4) and Brace (3): never taken.
   - Set a Prop, by contrast, he took on 11 of 14 offers.
   - Pail of Daylight: he laid it 6 times in run 5's Hall, where no foe is a night thing, so its stone never lands there. It still fires before Drive Home and leaves the fight when used, so it adds one step to Drive Home's hit. Every card that fires feeds Drive Home, which is part of why one card dominates.
10. **The block tooltip measures the lay gesture, not hesitation.** The four runs BRIEF 5.23 counted have 1,086 block tooltips in their look lists, not 875. 1,007 of them came before a lay, and 832 of 913 lays (91%) end on a block tooltip: the block is the drop target. His slow decisions are elsewhere: reading a new rare card (Temper, 118 s; Pail of Daylight, 61 s; Raise the Fold, 44 s; Light the Room, 40 s) and the first Work of a fight. His median Work fell from 26 s in run 1 to 16 s in run 5.

## Each run

The full account of every Work (the row, what stood, each foe's health and intent or "hidden", the HP lost to each foe and to snaps, ore dug, rings, what woke) is in `accounts/run-N-<seed>.md`. The tables generated from all of it are in `his-runs.tables.md`. Rows below are written left to right as block:card. Tier marks: s slate, B bluesilver, S salt-iron, R roots-metal.

### Run 1, seed 361977190: lost to the Great Tor (19 min)

| # | Fight | Works | HP | Lost to | Dug / rang / arrived | Then |
|---|---|---|---|---|---|---|
| 1 | Wolves at the Fold | 4 | 70→24 | wolves 40, snaps 18 | 4 / 0 / 1 | forged Mattock→B; took Cairn (of Cairn, Topple, Pick) |
| 2 | The Ice Cave (elite) | 3 | 24→36 | 0 (the wall took 48) | 0 / 0 / 0 | took Swing Through (of Read the Grain, Sledge, Swing Through) |
| 3 | The Stones Get Up | 2 | 36→31 | Crush 17 | 4 / 0 / 0 | forged Drive Home→B (436 s on that screen); skipped (Muffle, Chisel, Burst) |
| 4 | The Woken Bear | 2 | 31→25 | Maul 18 | 4 / 0 / 0 | took Pail of Daylight; forged Drystone Wall→B, Pick→B |
| 5 | The Bread Store | 1 | 25→37 | 0 | 0 / 0 / 0 | skipped (Lampstone, **Drive Home**, Sledge) |
| 6 | The Great Tor | 4 | 37→0 | Slam 26, Hail 12, snap 6 | 4 / 0 / 2 | |

In the first fight he laid the wall and lifted it again twice, in Works 1 and 3, and never fought with it standing. Every hit he laid drew a snap. In Work 3 his Mattock sat on the seam's face and dug 4 ore instead of hitting, which made noise and told a wolf to come.

The last three Works:

- **Tor, Work 2 (5 HP).** Cairn stood on 1. He laid 2:Drystone Wall(B), 3:Pail of Daylight, 4:Drive Home(B). The Pail turned the Tor to stone, so it lost its next move. Drive Home at salt-iron hit for 48, leaving the Tor at 59 of 143. He took 0. A wolf (20 HP) arrived.
- **Work 3 (5 HP).** He laid 3:Swing Through, 4:Pick(B). The Pick fired twice for 12 + 12, leaving the Tor at 35. The Tor's Batter 17 struck the wall twice as hard. A second wolf (26 HP, 2 Rise) arrived.
- **Work 4 (5 HP).** His hand held Drive Home(B), Read the Grain, Pick(s), Chisel, Swing Through and Lampstone. Cairn and the wall (2 health) stood. He laid 3:Swing Through, 4:Pick(s): 8 + 8, leaving the Tor at 19. Hail 13×2 took the wall's 14 health, and the second hit put 12 through. He went down. With 3:Swing Through, 4:Drive Home(B), Drive Home hits for 48 and then 60: the Tor and the first wolf fall, and he stays at 5 (checked by replaying that row, `whatif.ts`).

What led there: the first fight's 58 HP. The Tor's opening Slam was 26 whatever he laid; the best row in his hand left 11, and his left 5 after a snap. That left one mistake of margin, and Work 4 was the mistake.

### Run 2, seed 545695726: lost at Watch on the Shelf (22 min)

| # | Fight | Works | HP | Lost to | Dug / rang / arrived | Then |
|---|---|---|---|---|---|---|
| 1 | Wolves at the Fold | 3 | 70→60 | wolves 16, snap 6 | 4 / 0 / 1 | took Set a Prop (of Grain, Prop, Sledge); forged Mattock→B |
| 2 | The Stones Get Up | 5 | 60→55 | Crush 17 | 4 / 0 / 1 | took Set a Prop (of Grain, Prop, **Drive Home**) |
| 3 | The Ice Cave | 4 | 55→59 | 8 | 4 / 0 / 0 | took Struck Lode (of **Drive Home**, Swing, Lode); forged Pick, Pick, Wall→B |
| 4 | The Woken Bear | 5 | 59→53 | Maul 18 | 4 / 5 / 3 | forged Drive Home, Chisel→B; skipped |
| 5 | Three Wolves | 5 | 53→35 | wolves 24, snap 6 | 4 / 3 / 2 | took Set a Prop |
| 6 | The Great Tor | 3 | 35→33 | snaps 12, Tor 2 | 4 / 3 / 1 | took Temper (118 s on that choice) |
| 7 | Salt-Eels | 3 | 60→53 | eels 19 | 6 / 8 / 1 | forged Wall, Mattock→S; skipped |
| 8 | The Shell-Beast | 2 | 53→65 | 0 | 6 / 4 / 1 | forged Chisel, Pick→S; took Light the Room (of **Drive Home**, Light the Room, Mattock) |
| 9 | The Sea Serpent (elite) | 5 | 65→60 | Serpent 17 | 6 / 10 / 3 | took Read the Grain; forged Pick, Drive Home→S |
| 10 | Watch on the Shelf | 2 | 60→0 | Stair Watch 60 | 6 / 2 / 0 | |

He learned the first fight's lesson at once: Work 1 was 1:Cairn, 2:Drystone Wall, 3:Mattock, and the wall stood before the hit, so there was no snap. He passed on Drive Home three times for Set a Prop, Struck Lode and Light the Room. This is the one run where Drive Home did only 37% of his damage.

The last three Works:

- **Sea Serpent, Work 5 (48 HP).** Cairn, Temper, Struck Lode and a wall stood. He laid 2:Read the Grain, 5:Pick(B), 7:Pick(S). The Picks fired at roots-metal +7 and +8 for 94 and 104, felling both arriving eels. Fight won, healed to 60.
- **Watch, Work 1 (60 HP).** His hand held Cairn, Lampstone, Set a Prop ×2, Struck Lode, Pick(S) and Chisel(S): no wall. He laid 1:Cairn, 2:Struck Lode, 3:Lampstone, 4:Chisel, 5:Pick. The Pick sat on the face and dug 6 ore, which told an arrival to come. The Lampstone lit two Stair Watches, which are not night things and whose intents were already shown. Both Strikes hit: 14 + 14. Every one of the 3,620 rows his hand allowed ends at 32 HP.
- **Watch, Work 2 (32 HP).** Both Watches showed Thrust 8×2, which reaches past walls: 32 damage. He laid 4:Swing Through, 5:Pick(S), lifted the Swing Through, tried Temper, laid Swing Through again, lifted it, and laid 4:Drystone Wall. The wall stood, the reach passed it, and he went down. With Swing Through, the Pick fires twice at roots-metal for 24 + 24 into Watch 1 (44 HP after Struck Lode's 6), and Watch 1 falls. He would have been at 16, with two eels arriving (80 HP with 4 Rise and 110 HP with 8 Rise) and Watch 2 at 14.

### Run 3, seed 2443828041: lost at Two Cage-Tenders (25 min)

| # | Fight | Works | HP | Lost to | Dug / rang / arrived | Then |
|---|---|---|---|---|---|---|
| 1 | Wolves at the Fold | 3 | 70→70 | 0 | 4 / 0 / 1 | took Swing Through; forged Wall→B |
| 2 | The Stones Get Up | 8 | 70→70 | 0 | 4 / 0 / 1 | skipped; forged Chisel→B |
| 3 | The Ice Cave | 4 | 70→58 | Thaw 24 | 4 / 0 / 0 | took Drive Home (his second); forged Mattock, Drive Home→B |
| 4 | Three Wolves | 3 | 58→64 | snap 6 | 4 / 0 / 1 | took Set a Prop |
| 5 | The Woken Bear | 4 | 64→70 | 0 | 4 / 0 / 2 | skipped; forged Pick, Drive Home→B |
| 6 | The Great Tor | 4 | 70→48 | snaps 24, wolf 8, Tor 2 | 4 / 0 / 2 | took Struck Lode; forged Pick→B |
| 7–11 | Salt-Eels, Sea Serpent, Road-Crawlers, Shell and Eel, Watch | 20 | 64→66 | Watch 16, nothing else | 30 / 24 / 8 | took Wall, Prop, Grain, Pail; 9 raises |
| 12 | Maren on the Salt Stair | 5 | 66→34 | Spear 28, Watch 16 | 0 / 7 / 3 | took Raise the Fold |
| 13 | The Household | 4 | 61→23 | Households 50 | 8 / 9 / 1 | forged Mattock, Wall→R, Fold→B→S; skipped |
| 14 | The Heat-Hungry | 2 | 23→15 | 20 | 8 / 2 / 0 | forged Wall→R; skipped |
| 15 | Two Cage-Tenders | 1 | 15→0 | Hammer 16 | 0 / 3 / 0 | |

He cleared Act 2 losing 16 HP before Maren. The Hall then took 70 HP in two fights in which every foe's intent was hidden in every Work and he laid no light. In The Household's Work 1 a Lampstone was in his hand. Work 2 of that fight cost 32 HP; his own cards in a better order (Raise the Fold before Struck Lode, so Swing Through doubles the wall) would have kept 16 more.

The last three Works:

- **Heat-Hungry, Work 1 (23 HP).** Both intents were hidden. He laid 1:Cairn, 2:Raise the Fold, 3:Swing Through, 4:Set a Prop, 5:Mattock(R). The Mattock sat on the face and dug 8 roots-metal ore, which made the dark tell of an arrival. Heat-Hungry 1 hit twice for 10, and Heat-Hungry 2 fed for 4 Rise, leaving him at 3 HP.
- **Heat-Hungry, Work 2 (3 HP).** The course was 8 blocks wide after the Props. He laid 3:Read the Grain, 4:Set a Prop, 5:Pail of Daylight, 6:Pick(S), 7:Swing Through, 8:Drive Home(S). Drive Home at roots-metal +1 hit for 272 and 306, and both Heat-Hungry fell. Fight won, and with it the kit's song; healed to 15. The Pail's stone found no night thing, but the Pail counted as a card fired before Drive Home.
- **Two Cage-Tenders, Work 1 (15 HP).** Both intents were hidden. He laid 1:Swing Through, 2:Raise the Fold(S), 3:Struck Lode, 4:Set a Prop, 5:Set a Prop, 6:Pail of Daylight. Both Tenders Hammered (batter 19). The Fold took 38 and 6 and lay flat, and the second Hammer put 16 through. The best of the 28,961 rows his hand allowed leaves 11 HP: 1:Struck Lode, 2:Pail, 3:Swing Through, 4:Chisel, 5:Raise the Fold. There Swing Through makes Chisel fire twice, and the Fold stands two tiers higher.

What led there: entering the Hall with no plan for the glare. He lost 86 HP in Act 3, all of it to hidden foes. He then took the elite at 15 HP over The Kept Rooms. No rest exists to recover HP: the only healing is 12 HP after each fight.

### Run 4, seed 2131458393: won (33 min)

| # | Fight | Works | HP | Lost to | Dug / rang / arrived | Then |
|---|---|---|---|---|---|---|
| 1 | Wolves at the Fold | 3 | 70→46 | wolves 24, snaps 12 | 4 / 0 / 2 | took Raise the Fold; forged Mattock→B |
| 2 | The Stones Get Up | 2 | 46→57 | 1 | 4 / 0 / 0 | took Pail of Daylight; forged Fold→B |
| 3 | The Ice Cave | 4 | 57→69 | 0 | 0 / 4 / 0 | took Struck Lode |
| 4 | The Woken Bear | 2 | 69→70 | 2 | 0 / 5 / 0 | took Set a Prop |
| 5 | Three Wolves | 3 | 70→32 | snaps 36, wolves 14 | 4 / 4 / 2 | forged Drive Home, Wall, Chisel, Pick→B; skipped |
| 6 | The Great Tor | 4 | 32→44 | 0 | 4 / 3 / 2 | took Temper |
| 7–12 | Salt (Eels, Serpent, Crawlers, Shell and Eel, Watch, Maren) | 22 | 63→30 | Watch 36, Maren 28, eels 9 | 36 / 61 / 10 | took Prop, Grain; 8 raises |
| 13 | The Household | 5 | 60→54 | 18 | 8 / 15 / 2 | laid one Lampstone, which lit all 5 Works; forged Mattock, Fold→R |
| 14 | The Kept Rooms | 4 | 54→66 | 0 (walls took 93) | 8 / 13 / 2 | took Set a Prop; forged Drive Home, Chisel→R; colour |
| 15 | Two Cage-Tenders | 5 | 66→64 | 14 | 8 / 16 / 3 | forged Wall, Pick→R; took Light the Room; dew |
| 16 | The Heat-Hungry | 4 | 64→28 | 48 | 8 / 11 / 1 | forged Pick→R; song |
| 17 | A Cage-Tender | 5 | 28→40 | 0 | 8 / 13 / 3 | warmth |
| 18 | Aldous Stowe | 4 | 40→40 | 0 | 8 / 7 / 2 | won |

This is his Tor fight solved: Pail of Daylight turned the Tor to stone in Work 1, a bluesilver wall took the Batter, and Swing Through, Struck Lode, Chisel and Drive Home felled the Tor (133 HP and 10 Guard) in Work 3. He lost 0 HP. His one big order miss came in Three Wolves (36 HP of snaps; see finding 6). In Act 3 the noise climbed every fight. The arrivals at Stowe weighed 320 and 404 HP, and Drive Home felled the 404 in one fire.

The last three Works (Stowe, with the full kit):

- **Work 2.** He laid 1:Read the Grain, 4:Struck Lode, 5:Pick(R), 6:Set a Prop, 7:Mattock(R). The Mattock dug 8. Stowe's call brought no one (song).
- **Work 3.** He laid 1:Read the Grain, 5:Chisel(R), 6:Pick(R), 7:Swing Through, 8:Drive Home(R), with Temper, the wall and Struck Lode standing. Chisel at roots-metal +4 hit for 64, Pick for 74, and Drive Home for 512 and 576. Stowe fell from 608.
- **Work 4.** The same row felled the two arriving Households (223 and 404 HP). Fight won, run won.

### Run 5, seed 3594782583: won (24 min, the "one more game")

| # | Fight | Works | HP | Lost to | Dug / rang / arrived | Then |
|---|---|---|---|---|---|---|
| 1 | Wolves at the Fold | 4 | 70→60 | wolves 16, snap 6 | 4 / 0 / 2 | forged Mattock→B; skipped |
| 2 | The Bread Store | 3 | 60→70 | 0 | 4 / 0 / 0 | took Read the Grain; forged Drive Home→B |
| 3 | The Ice Cave | 7 | 70→52 | wolf 16, Thaw 8, snap 6 | 4 / 0 / 1 | forged Wall→B; skipped |
| 4 | The Woken Bear | 3 | 52→64 | 0 | 4 / 0 / 1 | took Drystone Wall; forged Wall, Pick→B |
| 5 | The Stones Get Up | 2 | 64→70 | 0 | 4 / 0 / 0 | forged Chisel→B |
| 6 | The Great Tor | 2 | 70→70 | snap 6, Tor 2 | 4 / 0 / 0 | took Struck Lode |
| 7 | Salt-Eels | 7 | 70→70 | 0 | 6 / 6 / 3 | a Lampstone lit all 7 Works (no Ravenous); 4 raises; took Set a Prop |
| 8–11 | Shell and Eel, Serpent, Watch, Crawlers | 14 | 70→54 | Watch 32, eel 18, Crawler 8, Serpent 5 | 24 / 15 / 5 | took Prop ×2, Pail; 4 raises |
| 12 | Maren on the Salt Stair | 5 | 54→38 | Spear 28 | 6 / 4 / 3 | took Raise the Fold |
| 13 | The Household | 4 | 62→48 | 26 (all hidden) | 8 / 8 / 1 | forged Drive Home→R, Fold→B→S→R |
| 14 | The Kept Rooms | 4 | 48→60 | 0 (walls took 79) | 8 / 5 / 1 | forged Mattock→R; colour |
| 15 | Two Cage-Tenders | 4 | 60→34 | 38 (Work 1, no row helped) | 8 / 7 / 2 | took Temper; dew |
| 16 | A Cage-Tender | 1 | 34→46 | 0 | 0 / 0 / 0 | felled 250 HP in one Work; warmth |
| 17 | The Heat-Hungry | 3 | 46→38 | 20 | 8 / 10 / 1 | three raises to roots-metal; song |
| 18 | Aldous Stowe | 3 | 38→38 | 0 | 0 / 6 / 1 | won |

This is the strategy he said he had figured out, played fast: median 16 s a Work against 26 s in run 1. The Tor fell in 2 Works. His one Lampstone went down in the Salt's first fight, where a light removes Ravenous from night things, and it stood for all 7 Works. Act 3's hidden intents still cost him every HP he lost there (84), and a light sat unlaid in his hand in 11 of the 16 Hall Works with a hidden intent. Stowe went from 791 to 43 in one Work. That row was 1:Pail of Daylight, 2:Raise the Fold(R), 4:Drystone Wall(R), 5:Set a Prop, 6:Chisel(R), 7:Swing Through, 8:Drive Home(R), with Temper standing on 3.

## Across the runs

**What he learned, run by run.**

| | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 |
|---|---|---|---|---|---|
| First fight's Work 1 had a wall | no | yes | yes | no | no |
| HP lost in the first fight | 58 | 22 | 0 | 36 | 22 |
| HP lost to snaps in Act 1 | 24 | 24 | 30 | 48 | 18 |
| HP lost in Act 1 | 137 | 109 | 64 | 89 | 60 |
| Swing Through / Drive Home laid | 11 / 7 | 18 / 6 | 55 / 32 | 33 / 29 | 39 / 33 |
| Set a Prop / spikes taken | 0 / 0 | 3 / 3 | 2 / 2 | 3 / 4 | 3 / 3 |
| Forge raises | 4 | 12 | 21 | 21 | 24 |
| His order was the best | 12 of 14 | 18 of 29 | 31 of 52 | 44 of 63 | 45 of 61 |
| Median seconds a Work | 26 | 20 | 17 | 24 | 16 |

- **From run 1 to run 2: the wall first, for a while.** In run 1 the wall never stood in the first fight. In runs 2 and 3, Work 1 of the first fight was Cairn, wall, then a hit, and the fight cost 22 and 0. In runs 4 and 5 he opened Cairn, then Chisel or Swing Through, then Mattock, with no wall, and it cost 36 and 22. Snaps still cost him 18 to 48 HP in Act 1 in every run.
- **From run 2 to run 3: Drive Home.** He went from 6 Drive Home rows to 32, and from 18 Swing Through rows to 55. He found the Swing Through and Drive Home line.
- **From run 3 to runs 4 and 5: width and spikes.** Set a Prop makes the course longer, so more cards fire before Drive Home. Struck Lode and Temper are spikes that add to their own numbers every Work. And the forge raises every card that hits to roots-metal by Act 3.
- **What did not change: the light.** He laid exactly one Lampstone in each run.
- **What he relied on.** His most frequent rows are "[Cairn] Swing Through Mattock" and "[Cairn] [wall] Swing Through Pick" in Acts 1 and 2. By Act 3 a typical row is Read the Grain, then the standing Struck Lode, Temper and wall, then Chisel, Pick, Swing Through and Drive Home.

**The forge.** He raised almost every card the forge offered as soon as he had the ore. The forge lists Mattock first, and Mattock was his first raise in 4 of 5 runs. What he left was ore, not offers: 17 bluesilver in run 2, and 29 to 33 salt-iron carried out of Act 2 in runs 3 to 5. Salt-iron ore raises a card only up to salt-iron. Once every card the forge raises is there, the forge offers nothing for it, and each further dig is noise for nothing.

**Card rewards.** 62 card screens, 24 skipped. Taken: Set a Prop 11 of 14 offers, Read the Grain 4 of 15, Struck Lode 4 of 8, Pail of Daylight 4 of 10, Temper 3 of 6, Raise the Fold 3 of 9, Swing Through 3 of 5, Light the Room 2 of 8, Drystone Wall 2 of 8, Cairn 1 of 8 and Drive Home 1 of 7. Never taken: see finding 9. These counts show what he chose; they do not measure what each card is worth.

**Time and looks.** Lays took 53 to 64% of his time in runs 2 to 4. Pressing Work took him about 2 s. His slowest Works:
- the first Work of his first fight: 125 s in run 1, with 8 lays and 5 lifts;
- the first Work of the Salt: Salt-Eels Work 1 in run 2, 80 s;
- Maren's Work 3 in run 3: 86 s, with 18 lays and 13 lifts while a Watch and an eel arrived.

What he hovered most, besides the block he dropped on: Swing Through (616), Pick (481), Read the Grain (457), Drive Home (399), and the Work button (305), whose tooltip forecasts the Work. He hovered the "Unread" intent tooltip 0 to 3 times a run.

## The strongest player on his seeds

**Which player.** The harness names `expert` (T2 search, beam 10, 120 nodes) as its strongest. On delve it is not. Measured on dev[0..40), Hard, 2 workers:

| Player | Won | Died in Act 1 / 2 / 3 | Mean fights reached | Wall time |
|---|---|---|---|---|
| expert (T2 10/120) | 0 | 20 / 20 / 0 | 8.2 | 2 s |
| T2 40/600 | 0 | 3 / 34 / 3 | 11.5 | 4 s |
| P4 (lookahead run policy) | 0 (1 capped) | 2 / 34 / 4 | 11.3 | 125 s |
| P4 40/600 | 0 | 4 / 26 / 10 | 11.6 | 43 s |
| T2 120/3000 | 1 | 2 / 22 / 15 | 12.9 | 9 s |
| T2 300/12000 | 2 | 2 / 16 / 20 | 13.7 | 15 s |
| **T2 1000/50000 (t2full)** | **2** | **2 / 14 / 22** | **14.1** | 28 s |

The gain over expert is real on these 40 paired seeds: +5.9 fights, 95% interval 4.9 to 6.9, better on 39 and worse on 0. Widening past 300/12000 adds +0.4 (interval −0.2 to 0.9), so the search is saturated there. No setting took a card. P4 with a 1000/50000 beam was stopped after 12 minutes on dev[0..40) and not measured there.

**On his seeds** (Hard, one run each, seconds per run in brackets):

| Seed | He | expert | T2 40/600 | t2full | P4 | P4 1000/50000 |
|---|---|---|---|---|---|---|
| 361977190 | lost, Tor (f6) | lost, Tor (f6) | lost, Wolves (f1) | lost, Wolves (f1) | lost, Household (f13) | lost, Wolves (f1) |
| 545695726 | lost, Watch (f10) | lost, Watch (f11) | Maren (f12) | Maren (f12) | Sea Serpent (f10) | Heat-Hungry (f14) |
| 2443828041 | lost, Two Tenders (f15) | Tor (f6) | Maren (f12) | Maren (f12) | Maren (f12) | Household (f13) |
| 2131458393 | **won** | Watch (f11) | Maren (f12) | Two Tenders (f16) | Maren (f12) | Maren (f12) |
| 3594782583 | **won** | Tor (f6) | Maren (f12) | Maren (f12) | Sea Serpent (f10) | Heat-Hungry (f14) |

Each bot run took 0 to 5 s. On seed 361977190, the wide T2 settings stall in the first fight: they lay rows that hit nothing (Lampstone, Read the Grain alone, or empty rows) for 9 Works while four wolves gather Rise, and die. The narrow expert does not stall there. This is a fault of the player's search, met on one of the five seeds.

**Fight by fight, t2full against him** (the bot's leads differ, so fights are matched by name; the full side-by-side is in `his-runs.tables.md`):

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Fights both fought | 23 | 19 | 4 |
| The bot lost less HP | 10 | 8 | 2 |
| He lost less HP | 8 | 8 | 2 |
| Same | 5 | 3 | 0 |
| His HP lost minus the bot's | +46 | −7 | −31 |

- **Where the bot did better, and why.**
  - Wolves at the Fold: on the four seeds where it did not stall (seeds 2443828041, 545695726, 2131458393 and 3594782583), it lost 0, 0, 2 and 6 HP where he lost 0, 22, 36 and 22. Its first row had a wall standing before the hits on three of the four. His first rows in runs 4 and 5 had none.
  - Watch on the Shelf: it lost 28, 0, 0 and 0 where he lost 60, 16, 36 and 32. It meets the Watches at noise level 0 to 1, against his 2 to 5. On seed 2131458393 its starter row 1:Cairn, 2:wall, 3:Swing Through, 4:Drive Home fells a Watch in Work 1, so only one Watch is left to Thrust.
  - Overall it digs and rings far less. It takes no spikes and raises few cards, so each later fight opens quieter: noise level 0 to 2 against his 2 to 13.
- **Where he did better, and why.**
  - Every fight that asks for a built deck. Maren: he won 3 of 3 (lost 28, 28 and 44); the bot died at Maren on 3 of the 4 seeds where it reached her.
  - The Great Tor on two seeds: 0 against 33, and 8 against 20.
  - The Kept Rooms: 0 against 39.
  - Two Cage-Tenders: he won it 2 of 3 times; the bot reached it once and died.
  - Underneath all of these: the bot never takes a card and seldom forges, so its damage stays the starter's. He took Set a Prop and the spikes, raised everything to roots-metal, and built the Drive Home row.

So the bot is a safer Act 1 player and a far weaker run player. His Act 1 losses come from greed (digging on the face, spikes ringing early) that pays off from Maren onward.

## How this was measured

All of it runs from `yard/` in the worktree `yard-bal` (branch `yard-delve-balance`), on the engine the browser runs (`games/delve/client/engine.tsx`, loaded as `pnpm sim:runlog` loads it). The scripts are in this folder:

| Script | What it does | Time |
|---|---|---|
| `extract.ts` | Replays each of his logs; writes each run's account (`accounts/`) and its JSON. Writes the HP lost to each source parsed from the engine's own narration. That parse matches the HP the engine shows on every Work except the killing blows, where HP floors at 0. | 6 s for 5 runs |
| `account.ts` | The reader both `extract.ts` and `bot-seeds.ts` use. | |
| `summary.ts` | The tables in `his-runs.tables.md`. | 1 s |
| `bot-seeds.ts` | A sim player on his seeds, from his own start (start hash checked), on the browser's engine through `loops/player.ts`. | 0 to 5 s a run |
| `orders.ts` | His cards in every order on his blocks, for each Work, up to 720 orders. | 356 s for runs 1 to 4, then 223 s for the final run 5, on 1 thread |
| `whatif.ts` | One other row at one of his Works. | 1 s |
| `brute.ts` | Every row his hand could lay at one Work, packed from the leftmost free block. With a light in hand, also the best row with and without it. | 1 to 155 s |

The population runs used `node packages/sim/bin/sim-runs.ts --game delve --skill expert [--bot p4] [--beam B --max-nodes N] --hard --runs 40 --seeds dev --workers 2`.

**Limits.**
- `orders.ts` and `brute.ts` count HP at the end of one Work, and that HP includes the 12 HP heal when a Work ends the fight. They do not price what an order does to later Works, such as a wall that stands longer or noise rung.
- `brute.ts` lays no gaps.
- The block "Lost to" counts and the damage shares by card count gross hits, Guard and overkill included.
- Run 5 was played on build `3842eef2` under a fresh player id, so its profile starts at 0 runs played. Its content hash is the same as the other runs'.
