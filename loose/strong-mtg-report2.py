p='$LEAD/reports/strong.md'; s=open(p).read()
assert "## Magic, the eight ready decks" not in s
row="| Magic, ready decks | 45% of 86 (+-11) | 47% of 128 (+-9) | 15 of 32 (47%, +-17), last state measured; 2 of 8 with the states before it | 3.6, longest 7.9 |\n"
sec='''## Magic, the eight ready decks

- **Haiku against Hard, last state measured (cards/main 3da7c2bb8): 15 of 32 (47%, +-17).** Not more than half. Sixteen pairings, both seats, seeds 300 to 451. By deck: Simic v Red -+, v Jeskai ++ (3 of 4); Landfall v Dimir ++, v Azorius -+ (3 of 4); Jeskai v Golgari --, v Dimir ++ (2 of 4); Dimir v Izzet +-, v Golgari -+ (2 of 4); Azorius v Simic ++, v Dimir -- (2 of 4); Golgari v Landfall +-, v Red -- (1 of 4); Izzet v Azorius --, v Landfall -+ (1 of 4); Red v Jeskai -+, v Landfall -- (1 of 4). Four matches a deck say nothing about a deck. Minutes a match 3.6 (median 3.1), longest 7.9, 29 calls.
- The states before it: 0 of 1 (as it was), 2 of 6, 0 of 1; one more I stopped at 3 life against 22. Those last two were Azorius v Jeskai: 62 turns, 107 calls, 20 minutes. That pairing was not played again, so nothing shows that it now ends within ten minutes.
- **Alone, 3 s a decision, same deck both seats: 45% of 86 (+-11)** (three close states together: 49% of 45, 47% of 15, 38% of 26). Izzet 7 of 14, Landfall 5 of 15, Red 6 of 12, Azorius 4 of 11, Simic 5 of 10, Dimir 6 of 10, Golgari 3 of 8, Jeskai 3 of 6.
- **Ceiling of knowledge 47% of 128 (+-9)**: seeing every hidden card is worth nothing here, so an even harness was all there was to expect from this road. That is no ceiling of play. The deal and the decks decide much: of 74 deals played twice with Hard and Regular changed over, 32 went to Hard both times, 39 to the same side, 3 to Regular both times (mtg-balance).
- **A fault was in all 32 matches, and I had made it common**: with 3da7c2bb8 every drawn Marang River Regent and Harvester of Misery had what it does from the hand, and kept it in play (three cards a turn for four mana). Seen used so in 2 of the 32, both lost: once by Hard (320), once by Haiku (331). The play-outs could use it too, on both sides; how much that moved the shares told is not measured. Mended by another builder in 22eca8700.
- On cards/main since b1bc7efc5 and **in none of these matches**: the rule about the opening hand counts for less (3 won tries ahead instead of 12; Haiku was talked out of a good hand of two lands in match 400, went to five cards and lost), no call only to end the turn after a look (21 of 644 calls), and the additions to the deck pages.

What was wrong and is mended:
1. It was told one line at a block, a choice and the opening hand, and turns without their attack and end. Now Hard's own whole turn, the same with nobody and with everybody attacking, and the best other turns its search tried.
2. Its line stopped after every spell the other side could have answered. Now it goes on when they pass or block nothing.
3. Few tries: a play-out took 0.1 to 1.2 s, for the strike back was searched without bound on full boards. Bounded for the quick player, the fight compiled, four turns ahead instead of eight (that tells the winner of 77 of Hard's matches as well): median tries of a line 10 before, 31 after.
4. A line that dropped out after a few lucky deals read better than the best one ("24% of 20" above "43% of 7"). It is told as far from the best as it was in the deals both met. For every game.
5. A drawn card never had what it does from the hand: nobody, Hard and people included, could cast Coil and Catch or throw Harvester of Misery away unless the card had been returned to the hand. (See the fault above for what this mend left open.)
6. "Ward 2 life" counted Squelchers in the library; Fecund Greenshell counted lands anywhere.

Disproved: a judge learned from 3,161 quick matches (right 70% against 61% on quick matches, but worse on Hard's own: log loss .620 against .570 on 309 positions); a softer mulligan rule (470 sevens it sends back with two to four lands: kept 44%, sent back 41%, +3 +-6).

What still loses:
- **It is told too much.** Each match counted once, the first line read 60 on average and 47 of 100 were won; in the first third of a match 62. By positions: told 50 to 59 won 38, 60 to 69 won 48, 70 to 79 won 55, 80 to 89 won 70, 90 to 99 won 92. After 25 matches this looked right; after 32 it does not. Not mended. The quick player on the other side is weaker than Hard, and the best of several lines is partly the luckiest: neither is proven to be the cause.
- Golgari's losses to Landfall, all by Earthbender Ascension. In 311 at turn 10 the match was lost whatever it did: Maelstrom Pulse 5 of 31, our line 6 of 31, played out by Hard.
- Azorius against Dimir, 0 of 2: long, 38 and 55 decisions, one by an empty library. Told 74 and 71 at the start.
- Haiku follows: 89 of 746 plays were lines of its own, and all plays told below the first line gave away 18 points a match. More is to be won in what it is told than in how it plays.

'''
a="| Draft, ready decks |"; assert s.count(a)==1 and s.count("\n## Drafting\n")==1
s=s.replace(a,row+a).replace("\n## Drafting\n","\n"+sec+"## Drafting\n")
open(p,'w').write(s)
