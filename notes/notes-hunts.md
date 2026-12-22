# The nineteen hunts: notes of whoever chooses and builds them
From the lead, 2026-12-22 16:44 UTC. Read before you choose.
Two players played a whole run on Hard by hand today and both won it at the first try, 19 fights of 19 and 21 of 21. What they say of the hunts:
- Act 1 is the tightest act (their lowest health was 27 and 17, both there). That is right as it is: its new hunts should be new, not harder.
- Act 3's plain hunts were EASIER than Act 1's: hunters of 78 to 114 health fell on turns 4 and 5, before any frenzy, and nothing they did on turns 2 and 3 mattered. Fangtooth and A Red Light (Act 2) were the best ordinary fights of a run. So Act 3's new hunts have to ask as much as those two, and to ask it by turn 2 or 3.
- Hunters with no kin (The Long Arms, Fangtooth late, Daggertooth) fall over once a deck works: "every turn is lay, cast, all strike".
- The decks that ran away: one that strikes many times (Strawberry Squid, Barreleye) with Sea Nettle's Sting on each hit; and food turned into size with The Shoal Turns, Greenland Shark, a full floor of six 5/5 and more from turn 5 ("bookkeeping": who strikes, who stands before the heavy one), 15 to 29 food lying unused.
- They wished for: a hunter that sheds Sting, one that punishes many small strikes, one that hits before turn 3, one for which a full floor of big bodies is the wrong floor, a use or a danger in a great heap of food, a reason for Rise.
- Carmine: both killed his second body the turn after it rose or two later; he never used his turns. (His fight is not part of the nineteen; the act's mender may touch it.)
The aim on Hard: a first try mostly loses, a player who knows the game wins about three in four. No hunt is to be a tax; a good deck may win quickly, but it should have had to look.

# The chooser's notes (workflow step `choose`). Times UTC, 2026-12-22.
16:55 read: worker.md, rules.md, foes.ts, fights.ts, keys.ts, map.ts, pool, story.ts, mechanics/fall/{foes,block,round,turn,ahead,floor}.ts, all hand notes, the workflow that comes after (its builders read my `engine`, `seen`, `figure`, `order`).
Free of the engine already (content only): several kin on one turn (fight's `arrivals` is a list), a kin that Grows or Rakes (`fallEnemyOp` takes them of any foe, only content's KinMove lacks the words), a hunter's `shell` (foeTakes reads it of any foe), a hunter's `threads`, the fall opening on food, kin of any body and round.
Rough first cut: A1 Barracudinas, Tiger, Eel, Humpback + 2 free; A2 Swallower, Phronima, Seal, Ray + 2 free; A3 Rattails, one of Lizardfish/Crab/Whipnose, Bigfin, Snubnosed Eel + 3 free (Hairy Crabs that wave = grow).
From the lead, 16:59: Act 1 comes DOWN on Hard: a simple test player gets past it in 24 of 100, and the hand players were nearest to death there. The plain hunts of Act 1 are to cost the starter 5 to 9 of her 80, the hard ones 12 to 15, and none may strike hard before she can have two bodies awake (turn 3). Agent "value" is easing today's Act 1 hunts and Broadbill now; Act 1's new ones follow its numbers. Act 3's go UP: plain 14 to 20, hard 25 to 32, to a deck that has grown.
