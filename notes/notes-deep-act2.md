# Act 2's hunts against the strongest decks (branch pelagic/hunts-2, tree ~/wt/hunts-2). Begun 02:58 UTC, 23 December
## Plan (each hunt: the question it asks)
- Teeth That Don't Fit (Daggertooth): `cuts`: whoever strikes it is cut by 1 for each that strikes this turn. How many to send.
- The Long Arms: `jets`: 20 damage a turn at most, then it is out of reach. Exactly 20, the rest guard its many arms. No longer dark.
- Round Holes: the biters from turn 1 on, two at once.
- Somebody's Inside (Pram Bug): each strike that reaches Maren makes her smallest its 3/3 Pram. Guard with whom lives.
- Cold Squid: Squids eat first and can still block. More of them, sooner.
- A Red Light (Loosejaw): it strikes before her followers do (if the engine lets it): guard on the last turn too.
- One Long Run: tires, then runs again on turn 5.
- Fangtooth: rakes everyone for one more each turn.
- Seal, Oarfish, Dragonfish, Swallower: rule kept, numbers only.
## Log
- 03:41 LANDED a05a63f1db: teeth (`cuts`, 72 health), giant (`jets` 20, 80 health, no longer dark), cookies (two a turn T1-5, 2/2, bites take power too, 62 health). Planner before (16 seeds): teeth 2.3/4.9T, giant 14.6/5.2T, cookies 1.7/4.6T, fangtooth 5.4/5.2, cold 2.7/4.8, lamp 7.1/4.6, oarfish 4.5/5.0, phronima 7.9/5.1, red 8.9/5.1, seal 7.7/4.9, swallower 8.2/5.6, blackfish 7.8/4.3.
- By hand after: teeth hand-2.2 s11 4 lost T5; hand-2.4 s11 0 lost T5 (at 70 health, before its strikes went up); giant hand-2.1 s12 ~60 lost T8 (before 80 health and softer T5-6), hand-2.3 s12 0 lost T7; cookies hand-2.2 s13 8 lost T4, hand-2.4 s13 11 lost T7.
- WIP: red = word `lights` (two Lightfish hide it), phronima = `barrels` anew (each of its strikes that reaches her makes her smallest its Pram), fangtooth = rake every other turn, harder each time, squid = fed ones still block, blackfish = runs again on turn 5.
- Tools: ~/play/hand/{pl.sh,see.sh,go.sh,probe.sh,setf.py}. Lead 03:19: hard hunts matter most, 18 to 25 by hand.
## Second set (04:00 to 04:30): the hard ones, then the ordinary ones
Each: before, after (planner = my look-ahead player with hand-2.1 to 2.4 over 3 or 4 shuffles each; by hand = that player's lines chosen turn by turn), why.
- Fangtooth 86, `crowds` "Its strikes are 1 stronger for each of your followers." Before 5.4 health 5.2 turns, nobody of the four had met it; after 18.4 / 5.8, by hand 22 T7 (2.4), 11 T6 (2.3). Rake was tried first and asked nothing of a hand that ate: numbers alone. This one makes a wide floor pay for its width.
- A Red Light 80, `lights` "While two Lightfish shine, your strikes cannot find it.", no longer dark, no Beckon; Lightfish two on T1 and one each T2 to T5. Before 8.9 / 5.1, by hand 7 and 9; after 20.0 / 5.4, by hand 18 T5 (2.2), 3 T7 (2.4), 58 T7 (2.1), 54 T8 (2.3, a slow draw; won with 72 in one turn). Lights came till T7 at first: those only hurt whoever was behind already.
- Somebody's Inside 86, `barrels` anew "If a strike of its reaches you, your smallest becomes its Pram." Before 7.9 / 5.1 (what it sank came over: they took the strike and killed the Pram); after 17.9 / 6.6 (the planner loses twice with 2.3, which by hand took 0), by hand 12 T6 (2.4), 0 T5 (2.2, older numbers), 0 T6 (2.3), 32 T7 (2.1), 54 and more (2.2, floor empty on T5).
- How Much Bigger? 84, holds at 18, three strikes on T2 and T4. Before 8.2 / 5.6, by hand 20 and 10; after 22.0 / 5.8, by hand 9 T5 (2.2), 12 T5 (2.4), 31 T5 (2.1).
- Cold Squid 64, `races`: one that ate is not tapped; Squids two on T1, one each T2 to T5; 4 food at first. Before 2.7 / 4.8, by hand 0, 5, 3, 8; after 7.0 / 5.6, by hand 7 T4 (2.4), 0 T6 (2.1).
- One Long Run 68, runs again on T5. Before 7.8 / 4.3; after 11.2 / 5.0 at 70 health and one more on three strikes; by hand 7 T4 (2.3), 13 T5 (2.2) at 62, 4 T7 (2.1), 12 T7 (2.3) at 70.
- A Sea Serpent 44. Before 4.5 / 5.0; after 6.7 / 5.8, and 10.1 / 5.8 a step up, then half of that step back; by hand 6 T5 (2.4), 1 T7 (2.3).
- Don't Wake It 78, rule and turns as they were. Before 7.7 / 4.9, after 7.1 / 5.2, by hand 4 T7 (2.1), 4 T5 (2.2).
- A Little Lamp 58, as it was in kind. Before 7.1 / 4.6; after 12.6 / 5.0, then T3 and T4 one less; by hand 0 T5 (2.1), 6 T4 (2.4).
- 04:35 last step up, by hand: Daggertooth (5 T, hand 0, 0, 0, 4 before it) and the Long Arms (10, 10): one more or stronger light strike a turn. After: teeth 8 T7 (2.2), 5 T6 (2.4); giant 7 (2.2), 22 (2.4); lamp 13 (2.2); Round Holes 32 (2.3); Fangtooth 31 T6 (2.2).
- Pram Bug: at most two Prams at a time (`most`), strikes one step up. Without the end the deck end-2.2 (Immortal Jellies, Herring Balls) won 2 of 12; with it 5 of 8, mid-2.2 and end-2.5 8 of 8.
- Seal 78: awake it strikes 17+10, 11+9+6, 18+10, 12+10+6.
- pack.test: the walk that cannot lose leaves off the rules that small strikes never get past (wards, lights, tall): it stood 150 turns before the Hairy Crab.
- Both the Pram Bug and Mother Holdfast use the moment `reached` (a strike of the hunter itself took health off her; not a squeeze).
- 04:48 LANDED d24d2c9afa (second set). Bot over 16 decks by 2: /tmp/hunts2-bot4.txt
