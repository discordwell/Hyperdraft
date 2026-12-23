# KICK

**Every gun kicks: a shot throws what it hits one way and your own ship the other.**

1. **What can I always do?** Move. Once a turn you nudge the ship one hex for nothing, and any gun may be fired at nothing for its kick.
2. **What does moving cost?** A shot. Your guns are your engine: to go left you fire right, and energy spent on going somewhere is not spent on hitting.
3. **Why invest in position?** A foe that aims at you is hit double, a push into something hard hurts more than the shot, and the hex you shoot from decides where you end. The best place is the dangerous one.
4. **How do I plan against movers?** They fire what they have already aimed, then move by a fixed rule with no dice. End turn shows the health you will have left; hold the pointer over it and every foe's next place is drawn. Only your next hand is hidden.

## A turn

1. The foes have aimed. Their lanes, shells and next arrivals are on the board.
2. You have 5 cards, 3 energy, 1 nudge. Drag a gun over the board: your ship aims at the pointer, its ghost slides the other way. Undo goes back to the draw.
3. End turn: foes fire in order. Their guns kick too, and hit the first thing in line, their friends included.
4. All foes move and aim. You draw 5. Shield is gone, health is not. You win when the last ship dies; loose torpedoes go dead.

**Crash.** What cannot slide crashes: 2 damage to both for each hex left over, and what is left of the push passes on to what was hit. Rocks and the belt at the edge do not give. The dead become wrecks, which can be shoved and break when they crash.
**Down the barrel.** You hit a foe double while it aims at you.
Board: 74 hexes, six directions. You: 60 health.

## Foes

| | health | moves | does |
|---|---|---|---|
| Dart | 12 | 3 | 6, kick 1, reach 3; its gun follows you one point; flies one hex further when pushed |
| Gunboat | 26 | 2 | broadside: 10 on three lines abreast, kick 2, reach 5 |
| Ram | 32 | 2 | charges 5 hexes: 14, push 2; hurts itself 14 on a rock |
| Mortar | 18 | 2 | shells your place and all beside it: 8, throws the neighbours 2 |
| Tug | 22 | 3 | 5, pulls you both together, 2 each, reach 6 |
| Nest | 24 | 2 | a torpedo one turn, a gun the next (6, kick 1, reach 4) |
| Torpedo | 4 | 4 | follows you: 10, push 2. Shoot it, shove it, or put something between |
| Flagship | 110 | 2 | both broadsides (10), then one great gun (18, kick 4), then two torpedoes; pushed one hex less |

Fights: **Three small** (Dart, Gunboat, a Ram on turn 3), **The pack** (Ram, Gunboat, Nest, Dart; Tug and Dart on turn 3, Mortar on turn 4), **The Flagship** (with two Darts).

## Cards (cost)

Starter: 4 **Cannon** (1) 6, kick 2, reach 5. 3 **Brace** (1) 6 shield, your next gun does not kick you. 2 **Swivel** (0) 2, kick 1, reach 3. **Harpoon** (1) 4, pulls you both 2.

- **Slide**, never stop. Headway (1): +1 damage per hex slid this turn. Side Guns (1): 2 to every foe you slide beside. Blank (0): kick 3, draw 1. Second Wind (0): draw 1 per 2 hexes slid. Long Nine (1): 5 through the whole line, kick 3. *Grows by distance times cards.*
- **Break**, throw them into things. Sledge (2): 6, throws 5. Toll (1): each crash makes every later crash 1 a hex harder. Iron Stern (1): your own crashes hurt only the other, twice. Scrap (1): throw a wreck. Burst (0): throw all beside you 3. *Grows by every crash.*
- **Stand**, stay in the lanes and swallow the kick. Nerve (2): +1 energy per hit on a foe aiming at you. Buttress (1): kick that does not move you no longer crashes you; your next gun gets +3 a hex. Anchor (1): 4 shield, nothing moves you. Great Gun (2): 10, kick 4, stays in hand, +6 a turn. Stare (0): draw 1 per foe aiming at you. *Grows by kick saved up.*
- **Bridges.** Hot Powder (1): all your guns kick 1 more. Triple Load (1): the next gun fires three times. Spinner (1): 3, turns a foe round. Taunt (0): a foe in line fires now. Broadside (2): 7 on three lines, kick 3.
- **Artifacts.** Fenders: you bounce and take no hurt. Gyro: 2 nudges. Long Glass: down the barrel is triple. Salvage Arm: a foe dies, +1 energy, draw 1. Wreck Hooks: wrecks fly 3 further and crash double.

## The count (8 seeds a line, `_bench/bench.mjs`, 2026-12-22)

| fight / deck | best: lost health, turns | still: won, lost | adrift: won, lost | greedy: lost |
|---|---|---|---|---|
| first / starter | 1.5, 4.3 | | | |
| hard / starter | 5.8, 6.3 | 0%, 52.8 | 88%, 45.0 | 16.8 |
| hard / slide | 0.0, 4.0 | 0%, 60 | 88%, 38.3 | 2.0 |
| hard / break | 1.0, 4.3 | 38%, 52.3 | 63%, 36.8 | 2.6 |
| hard / stand | 4.0, 5.5 | 88%, 20.3 | 38%, 31.3 | 9.3 |
| boss / starter | 12.8, 9.3 | | | |
| boss / slide, break, stand | 0.0, 2.9, 1.5; 3.4, 3.6, 4.9 turns | | | |

Best and greedy won every fight. Best repeats its last plan 0 to 2% of the time and finds 3 to 5 good plans a turn. 34,000 steps a second.

Read it with care. **Still** may not fire a gun that kicks, so it has few cards to play and proves less than it seems. **Best** loses almost nothing with a built deck: health hardly matters, and so neither does a better deck. It also rarely plays Triple Load, Stare, Taunt, Anchor and Burst, so those are not proven. The boss with the starter deck is longer than the 8 turns asked for.

**Best:** one gesture is attack, move and joke; order matters and nobody has to say so. **Weakest:** an exact forecast nearly always hides a turn that costs nothing, and long chains of crashes must be dragged to be understood. It can feel like pinball and not like heavy ships. **Another week:** something to want on the board besides safety, longer fights for built decks, and weight that lasts from turn to turn.

## Chosen from five, and cut

- **Every gun kicks** (chosen): five guns, six directions, any order, each from where the last one left you. No other has so many different turns.
- **Sun and shadows:** fine to look at, but its good places are places to hide.
- **Where you are hit is what burns:** the turns differ by card and not by place, and it is bookkeeping.
- **Cables:** three knots and nobody can forecast by eye. One knot lives on as the Harpoon.
- **The whirlpool** (research): a board, not a heart; it does not change what a card is. Steering foes by where you stand (research) came free.

Cut while playing: single-line guns (one step dodged them all), crash at 3 (foes killed themselves), foes that may back onto a rock, Double Load (now Triple), a Mortar that flees (a chore).
