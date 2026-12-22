import re,sys
p='$LEAD/reports/strong.md'; s=open(p).read()
row="| Magic, ready decks | ALONE | 47% of 128 (+-9) | HAIKU | MINUTES |\n"
sec='''## Magic, the eight ready decks

- **Haiku against Hard, last state (cards/main LANDED): HAIKU.** By deck: BYDECK. TIMES
- The states before it: 0 of 1 (as it was), 2 of 6, 0 of 1 and one stopped at 3 life against 22 (two control decks, 62 turns, 107 calls, 20 minutes: that pairing is the one that goes over ten minutes; it is not in the last series).
- **Alone, 3 s a decision, same deck both seats: ALONE.** Izzet 7 of 14, Landfall 5 of 15, Red 6 of 12, Azorius 4 of 11, Simic 5 of 10, Dimir 6 of 10, Golgari 3 of 8, Jeskai 3 of 6.
- **Ceiling of knowledge 47% of 128 (+-9)**: seeing every hidden card is worth nothing here. The deal and the decks decide: of 74 deals played twice with Hard and Regular changed over, 32 went to Hard both times, 39 to the same side, 3 to Regular both times (mtg-balance).
- Haiku played our first line or another of ours in PLAYS.
- What it is told is honest now: told 60 to 69 it won 57 of 100 such moments, told 70 to 79 it won 70, 80 to 89 won 79, 90 to 99 won 96 (last series; positions of one match hang together).

What was wrong and is mended (each with a test):
1. It was told one line at a block, a choice and the opening hand, and turns without their attack and end. Now Hard's own whole turn, the same with nobody and with everybody attacking, and the best other turns its search tried.
2. Its line stopped after every spell the other side could have answered. Now it goes on when they pass or block nothing.
3. 2 to 19 tries a line, a play-out 0.1 to 1.2 s: the strike back was searched without bound on full boards. Bounded for the quick player, the fight compiled, four turns ahead instead of eight (they foretell the winner of 77 of Hard's matches as well): 30 to 60 tries.
4. A line that dropped out after a few lucky deals read better than the best one ("24% of 20" above "43% of 7"): it is told as far from the best as it was in the deals both met. For every game.
5. **A drawn card never had what it does from the hand**: nobody, Hard and people included, could cast Marang River Regent's Coil and Catch or throw Harvester of Misery away, unless the card had been returned to the hand.
6. "Ward 2 life" counted Squelchers in the library; Fecund Greenshell counted lands anywhere.

Disproved: a judge learned from 3,161 quick matches (right 70% against 61% on quick matches, but worse on Hard's own: log loss .620 against .570 on 309 positions; Hard's `worth` stays); a softer mulligan rule (470 sevens it sends back with two to four lands: kept 44%, sent back 41%).

What still loses: LOSES
'''
