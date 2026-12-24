# lane bosses (worktree ~/wt/bosses-new, branch pelagic/bosses-new), from 00:16 UTC 24 Dec
Order: boss-1c Bull Sea Lion, boss-1d Man o' War, boss-2c The Flasher, boss-2d The Fire Body. Each landed before the next.
- 00:40 read briefs, own.ts, foes.ts, observe.ts, value.ts. Design of boss-1c: word `steals`; takes the dearest card (cost as it shows now) left in hand as the hunt's turn begins, from turn 1; of two alike the one held longest; a source and a Silt cost nothing, so they go last; at half he drops all: they cost nothing until cast (else giants come back to a hand that cannot pay), and that turn's hand limit does not count them. Then frenzy, no more stealing.
- 01:49 boss-1c landed, 4a6e039d9a. Next: play it whole on the trial page (won, lost, touch), Man o' War page.
- 02:03 Gloves landed (17.4 +-3.0). Cause: two strikes a turn against two ghosts an ink.
- 04:16 lead: Gloves next. My 02:03 landing had only the comment: numbers never written. Now three strikes from turn 2. Always count the file, not a spec, before saying landed.

## 24 December, 05:50 UTC
- The Flasher landed 05:30 (ca2140d611). health 100, second lamp at 52. File counted: 27.6 +-4.3 (16 real doors, 3 lost, 5.8 turns), starter 0 of 8. Glim with the starter 0 of 8, Holdfast 3 of 8, Glim on 12 real doors 29.9.
- The Fire Body: branch pelagic/bosses-fire. health 120, breaks at 60, back half 14. File counted (b8): 30.0 +-4.4 (16 real doors, 2 lost, 6.8 turns). The new half strikes from the turn after the break (own.ts `half.justIn`), so the page shows all that strikes in the turn of the break.
- Tools: `tools/up.sh TREE...` brings the screen in, tree after tree; `tools/land.sh TREE` types, pushes, reads origin back. `door2.ts --spec boss-2c/plain=1` counts a boss without its own rule: what the rule itself costs, deck by deck.
- hold.ts: a fish on a strike's shield guards that strike even where another crosses.
- 06:24: the Fire Body landed (f757255bb0; mended in c2502f01ba and 8603a4ea83). A part's health must come by healEnemy, never by `e.hp =`: the page folds events. Act 3's hard hunts counted on the old doors, `bn/p2-act3-hard.jsonl`: nothing changed there.

## 24 December, 06:55 UTC: Mother Holdfast, why she is free (lead's letter)
Doors: the strongest player's twenty at Act 2's boss (`bn/h20.jsonl`, one from each start), one fight each, Hard: `tools/h20.sh NAME TREE FIGHT "SPEC"`. Before: 13.8 +-3.4, none lost, 6.7 turns; six of 20 pay 0, seven under 5.
In all six that pay 0 not one arm ever holds on, so her rule is never in the fight. Three played turn by turn (bn/trace.ts):
- 2000087 (0): inks each turn, two ghosts 0/3 before the two strikes of turn 2, Dazzle has halved those to 3 and 2; its Herring Balls and a third body take turn 3's three. Never a strike left over; she is dead on turn 5.
- 2000129 (5 in 11 turns): the same with five ghosts and a Ventworm: 5, 3, 4 come where 3 toughness stands. It is so safe that it grows a Tripod Fish to 38 and ends her with it. The first arm is on in turn 6.
- 2000136 (26): Dazzle and ghosts too late, one light strike of 6 through on turn 2, then every turn.
So: she opens with the smallest strikes of the act (5 4, then 13 5 3, where Glim and the Flasher have three of 5 to 10), because her arms are to make them bigger. Who keeps out the small ones of turns 2 to 4 has kept out the whole fight.
- 06:58 her numbers, 20 same doors of the strongest / 19 of habit (health lost, the bot of door2 plays both): before 13.8 (7 under 5) / 15.3 (5 under 5); squeezes 8/8/10 on turns 3, 5, 7 (commit f7adcdb31c on bosses-new) 20.4 (0 under 5) / 21.5 (0). Now counting squeezes 8/6/9 (h5, i2), as habit rose by 6. Bigger strikes alone (A) left 5 free.
- 06:55 lead: keep what she asks, raise the price; no third fight for the decks that Flasher and Fire Body hurt. On the 8 shared doors her likeness to them falls or stays (2c .71 -> .53, 2d .75 -> .65 in the mean).
- Page, tip, ring, wiki, rules.md done in f7adcdb31c. `bn/keep2b.ts ROOT`: every keepsake, shown = happens (719 turns, 0 wrong). Pictures hd (desk), pd (phone) under way.

## 24 December, 07:06 UTC: Mother Holdfast landed, 35e88195b9 on pelagic/screen
Turns: grow 1 | 5 4 | squeeze 8, 5 3 | heavy 13, 5 3 | squeeze 6, 6 5 | heavy 15, 6 5 | squeeze 9, 7 6. Rest, sentence, look unchanged.
Health lost, one fight from each door, Hard, the searching bot plays both lists:
| | before | squeezes 8 8 10 | landed, 8 6 9 |
|---|---|---|---|
| strongest's 20 doors | 13.8 +-3.4, lost 0, under 5: 7 | 20.4 +-2.4, 0, 0 | 19.5 +-2.5, lost 0, under 5: 0 (least 8) |
| habit's 19 doors | 15.3 +-2.6, lost 1, under 5: 5 | 21.5 +-2.5, 0, 0 | 19.2 +-1.8, lost 2, under 5: 0 (least 9) |
No third fight for the same decks: Flasher (34.2) and Fire Body (26.9) counted on the same 20 doors. The ten that these two hurt least paid Holdfast 4.8, now 16.2; the ten they hurt most 22.7, now 22.8. Likeness by deck with the Flasher .52 -> .44, with the Fire Body .78 -> .33 (one fight a door, so rough).
Counted by spec; the file's turns were read back and are the same. `bn/keep2b.ts`: 719 turns with every keepsake (not Fishing Float, which asks as the fight opens), the arms and the health shown = what happens.
