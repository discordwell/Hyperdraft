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

- Every robot as what it is made of: the chassis and each part on it, in order, with its own power and body, the damage on it, and which one is outermost. Beside it the two sums: how hard it hits, and how much body stands before the workshop.
- Free mounts, and for a part in hand where it can go and what it costs there.
- Who is ready, who is exhausted, who was built this turn, who is held.
- The yard between the two sides, with the same numbers.
- Compute now and next turn, both workshops, what the other side holds as a number, and any card of it you have seen.
- The attack as lanes: each attacker, who stands in its way, what comes off on both sides, what goes through, and what is left of the workshop after it.
