# Clankers

Two workshops build robots and send them at each other. A robot is a chassis with parts welded on it, one over the other. What you weld on last is outermost, and is the first thing a hit takes off. Bring the other workshop from 40 down to nothing.

The rules live in `src/engine/clankers_core.py`, the cards and decks in `src/cards/clankers/CLAN/data/`, the seat at the table in `src/table/games/clankers.py`, the bots in `src/ai/clankers/`. How to play each deck: `src/table/guides/clankers/`.

## The rules

**Before the first turn** each side may put any cards of its hand back under its deck, once, and draws as many.

**Your turn.** Your robots are ready again. You get your compute: 2 on your first turn, one more each turn, up to 10. The second player gets one more on each of its first two turns. You draw until you hold six cards. Then, in any order and as long as the compute lasts: build, weld, run programs, set up machines, use what your robots can do, and attack once. Compute you do not spend is gone.

**Building.** A chassis becomes a robot. It rests the turn it is built: it cannot attack until your next turn, but it can block.

**Welding.** A part goes on a robot of yours that has a free mount, over everything already there. It adds its power and its body at once, so a gun welded on a robot that is ready shoots this turn. A few big guns take two mounts.

**A hit goes from the outside in.** The outermost part takes it first, then the next, and the chassis last. Damage stays. A part with no body left comes off, and its power goes with it. A robot whose chassis has none left breaks.

**What is left of an attack goes on into the workshop**, blocked or not. A block stops as much as the blocker has body. What is left of a card's hit on a robot goes nowhere, unless the card says so, as Big Swing does.

**The yard.** What comes off a robot, on either side, falls into the one yard between the two workshops, as good as new. On your turn you may weld any part from the yard for 1 compute, whoever it belonged to.

**The attack.** Send as many of your ready robots as you like. Each of them is exhausted by it, so it cannot block in the other side's turn. The other side puts at most one ready robot in the way of each. Every pair hits at the same moment.

**Drones** are parts that can also be built alone. Alone, a drone costs 1 more and is a small robot that may attack at once. Once a turn it may climb onto a robot of yours, or off one it was not put on this turn.

**Overtime.** From turn 25 of the match, whoever starts a turn loses 3 workshop, 6 on the next turn of its own, then 9, and so on.

There is no limit to robots, and an empty deck costs nothing.

| Kind | What it does |
|---|---|
| Chassis | the robot itself: much body, little power, and mounts for parts |
| Weapon, armour, gadget | parts: weapons bring power, armour body, gadgets a trick |
| Program | happens and is gone |
| Machine | stands in your workshop and works all the time |

## What a turn asks of you

- One more robot, which rests, or one more part, which works now? A robot is another body in the way; a part makes the hit you send this turn bigger.
- In which order do I weld? The gun outside is the first to go. The armour outside keeps it, and the next part you weld lies over both.
- Who attacks and who stays to block? Whoever attacks stands there exhausted when they come.
- What will lie in the yard when this fight is over, and who gets to it first? After your own attack it is you; after theirs, they.

## The four decks

- **Forge** (FORGE-Δ): one tall robot. From the third part on, each part costs it 1 less, so parts from the yard are free. Its guns are the biggest there are.
- **Ethos** (ETHOS-7): programs that set each other off, each cheaper than the one before; a lance that goes past every part to the chassis; and hands that keep what they knock off.
- **Mirth** (MIRTHBOT-1): a parade. Many small robots, drones that ride on them and hop off to stand guard, and a Tinkerling that climbs out of whatever breaks.
- **Bulwark** (BULWARK-9): walls. What stays home repairs itself or fires, and its mortars and lieutenants shoot from where they stand.

The other cards and the older decks of the CLAN set are in the code and are not dealt.

## What the board must show

- Every robot as what it is made of: the chassis and each part on it, in order, and the damage on it. Beside it the two sums: how hard it hits, and how much body stands before the workshop. At rest that is all: a coin, a blade and a nut, and a small grip on a drone or a gun of yours that can be moved now. A part's own power and body, its mounts, and which one is outermost, come when one points at the robot or holds a part. An exhausted robot sits, one built this turn stands in a scaffold until it may attack, one that programs do nothing to is under glass.
- Free mounts, and for a part in hand where it can go and what it costs there.
- Who is ready, who is exhausted, who was built this turn, who is held.
- The yard between the two sides, with the same numbers.
- Compute now and next turn, both workshops, what the other side holds as a number, and any card of it you have seen.
- The attack as lanes: each attacker, who stands in its way, what comes off on both sides, what goes through, and what is left of the workshop after it.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** the most even of the twelve, every deck 48 to 53 of 100, and the better player wins (Regular beats Hard in 13 ±3). One robot with everything on it wins for Forge alone, in 11 ±3 of 100 by its fourth turn, and has to be earned.
- **What is left of a hit goes on into the workshop, blocked or not, and there is no limit to robots. The two belong together.** Without the first the matches stalled and one tall robot won 0 to 4 of 100 against a swarm, with it 71; a limit of five robots brought the stalls back.
- **A chassis has little power for its price, about a half for each compute, and a drone built alone costs 1 more** (`DRONE_ALONE`). That is what makes welding worth it: without the extra 1 a Mirth that never welds won 53 to 62 of 100. A new chassis with good power for its price undoes this.
- **The hand is filled to six every turn** (`HAND`). So a card that draws a card is worth next to nothing, and a cheap card has to be a worse rate than a dear one, since cheap ones never run out.
- **Two pairs of cards belong together.** Foundryman at 3 compute and Containment Baffle at 2: change one, and count Forge against Ethos and against Bulwark. Workshop Sprinkler's four attacks (`WATER`) and the 1 damage of Repair Subroutine: the Sprinkler alone used to decide the match against Mirth (86 of 100 or 13), now it is 71 or 50.
- **The bot's opening numbers for Foundryman, Containment Baffle and Sparkbot are older than what these cards cost or hit for now** (`keep.*` in `src/ai/clankers/judge.json`). Run `scripts/table/clankers_learn.py hand` before judging a deck by how its bot opens.
- **A sign is a word somebody has to learn.** Every card had one of 39 signs, and one of 13 small discs said when; in five rounds new players asked what they mean, and thirteen of the nineteen points of the last of them were about that (29 December 2026). Now there are twelve (`does.json`), at most two on a card, on the programs and before the words of a held card; what none of them says is told when one points. The pair after that stumbled over one, the small "x2" of Apex Coilgun, which now has its words where the attack is read. Before a thirteenth: let the figure show it, or leave it to the words.
- **Mirth's crowd does not come** (a new player's match, 29 December 2026: Regular with Mirth against Bulwark, seed 235101772). From its fourth turn on it had 9, 11, 13, 18 and 24 robots, all ready, and sent one each time; it lost in the ninth. The door says that it "attacks with all of them at once". The level is where it shall be, so nothing was changed; but a crowd that never comes is a dull Mirth, and whoever works on the bots next should begin here: `attacks` in `src/ai/clankers/bot.py` tries nobody and everybody as its two beginnings and changes one robot at a time, and for each one sent it counts by itself how much it is missed at home. Whether that is what keeps the crowd at home, nobody has looked.
- **Grey is read as "exhausted", whatever it was meant for.** Six new players in two rounds, 99 points ([what they found](hands/clankers.md)): whatever is grey for another reason, or for longer, needs a sign of its own on the robot, as the lock and the open lock are. And a hit that goes on past a blocker is the one rule they had to work out by themselves: every number and line that shows it should also say it when pointed at.
- **With mixed decks the AI of the workshop decides more than any card:** BULWARK-9 adds 14 points in 100 to its side, ETHOS-7 takes 10 away (20,835 matches, Regular on both sides). The best card adds 3.
- **What counts programs begins the turn after it came** (`waits` on Subroutine Core, Containment Scribe and Heuristic Lance, 29 December 2026). Ethos's second turn was not the rare hand it was taken for: as the second player it took 15 or more in 182 of 1,730 deals and 20 or more in 72, up to 42. In 63 of those 72 something that counts programs had come out of the hand in that very turn, in 37 a second Core, built and woken by Reroute Power beside the one that stood there. Every other turn the other side could have played before it was tried, up to forty, and quick players went on: where 15 to 19 were taken none of them won in 7 of 19 deals, about as in any deal (8 of 30); where 20 and more were, in 8 of 10. So 20 is where it stops being earned.
  On those 182 deals 20 or more came 72 times before and 20 times after, 15 or more 182 and 117 times. In whole matches (358 deals, Hard with 12 tries for 60) Ethos won 54 ±5 of 100 before and 49 ±5 after, on the same deals 5 ±4 less: Forge 45 and 42, Mirth 58 and 52, Bulwark 58 and 52. In its third turn as the second player it takes 20 or more as often as before (44 of 600 deals and 44), as the first player half as often (44 and 22).

- **Mirth's sudden wins are left as they are** (29 December 2026). In 38 of 130 matches (Hard without play-outs on both seats) it won in one turn out of 24 workshop or more, 11 of them by its fourth turn. The other side had seen it: 5 to 16 robots stood there the turn before, 10 in the middle. And it could have done something: of the turns it could have played instead some lived through the blow in 33 of the 38, in all 11 of the early ones, and in 18 some went on to win. Joybomb was in 26, Swarm Surge in 22; the number the board foretells was a third of what came, as it says itself ("What they play first is not counted").

- **Both levels stand where they shall for somebody new** (the school, 29 December 2026: a model that knows card games and not this one, four decks against the other three, both seats): it wins 32 ±6 of 100 against Hard (76 of 240) and 62 ±8 against Regular
  (90 of 144). At our own page newcomers had won every match against Hard, six of six: few matches of good players say nothing about a level. Who begins seems to matter more to a newcomer than to the bots: against Hard 40 of 100 won as first and 23 as second (17 ±12 apart),
  between bots the first wins 53. It lies with Ethos (14 of 30 as first, 5 as second), Mirth (13, 7) and Bulwark (11, 5), not with Forge (10, 11); nobody has looked into why.
- **What Hard does not see: a blow that comes partly out of the hand.** Before it ends a turn it asks whether what stands across from it surely wins (`win.py`), and there the other hand is blank. What the hand adds it learns only from its play-outs, and the quick player
  in them overlooks wins. So its Forge sends everything against Mirth's crowd, or stays at home before one Joybomb too many. In 32 of the 76 matches Hard lost to the school's newcomers the last blow was larger than all the power that stood there as the turn began.
- **The mend is ready and is not in, on purpose:** branch `cards/why-hard-clankers` (`Level.heeds`: whoever plays the turns on takes a win of its turn that no block can stop, with its hand; the lines of a visiting AI have had that for long). It makes Hard harder, and Hard is where it
  shall be. Take it when Hard is to be harder. On 212 turns out of Hard's matches against itself the choice differs in 37, and from there the new one wins 5.4 ±4.4 of 100 more (80 whole matches each way). Whole matches of the new Hard against the old one were ended early, when it was clear that it stays out: 56 ±7 of 100 for the new one in 178,
  all of them as the first player, who wins 53 anyway: no proof. So first count it from both seats, and the decks again: Forge gained most. It thinks about a third longer (six matches).

**Tried, and did not work**

- Holding Ethos's second turn by a Cascade that needs somebody to hit: 80 of 750 deals with 15 or more after 79. By 3 compute in the second player's second turn: about 7.5 of 100 after 10.5, and it touches every deck. By a Core for 4: 3 of 600 deals with 20 or more after 29, but its third turn is halved too.
- A face on the crane's sign that shows how the match goes: four of six new players looked for its meaning. It is gone, the sign hangs there only when it has something to say.
- A judge learned from 4,000 matches: it foretells the winner better and won 41 to 49 of 100. More tries, longer play-outs and a better quick player: no more than today's 60 tries over 4 turns. A Hard that sees everything wins 48 (120).
- A robot that may block one more attacker for each part on it, to hold Mirth: 4.4 blocks a match after 4.2, and Mirth won as much.
- Tungsten Carapace for 2: Forge 45 of 100 against Ethos, but 70 against Bulwark. What saves the tall robot from the one saves it from the other.
- A faster Hard for counting pairings: Ethos against Forge 55 and 56, with the real Hard 64 (250).
- Lifting Mirth by one more body on a card: 42 to 43 of 100 after 42 (1,200 matches each). Only the second power of Sparkbot moved it. A single swap in Forge's list is worth 1 to 2 points at most.
