p='~/hands/scp.balance.md'
s=open(p).read()
a="- So far: four of the five lay in the same two decks (Graves, the Black Files) or beside one of them, for they are the first ones offered.\n"
assert s.count(a)==1
s=s.replace(a,"""- desk, match 2, guards (The Long Corridor against The Wrecking Crew, Hard), lost 4 to 9 in round 12: 4 of 6 locked up after turn 3, and nothing more in nine rounds. The Basement Ocean (4 heat, 3 points) cannot be locked up in the turn it is drawn, and in the hand it is 3 points for whoever breaks into the office: that was the end. In turns 6, 7, 9 and 10 the guards did the same thing: a lie into cell 1, heated three times.
- In all six matches: three won, three lost; five of them had Graves or the Black Files in them, the two the door offers first.
""")
open(p,'w').write(s)
p='~/wt/h-scp/docs/cards/scp.md'
s=open(p).read()
a="**Tried, and did not work**\n"
assert s.count(a)==1
s=s.replace(a,"""- **New players take the thieves' hand for cards to play and not for their life** (six matches of three new players, 28 December 2026, [hands/scp.md](hands/scp.md)). Both who lost as thieves were burned out in round 4 by the guards' own turn (The Amnestic Broadcast, The Helpful Knife) with one or two cards in hand, not in a break-in. "End turn" warns of it now. No number was changed.
- **The guards can be stuck ahead.** One new player had 4 of 6 locked up after turn 3 and lost in round 12: The Basement Ocean needs a second turn to be locked up, and in the hand it is worth 3 points to a break-in into the office. Not counted yet over many matches.

"""+a)
open(p,'w').write(s)
