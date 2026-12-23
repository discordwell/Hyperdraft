# Wake Cartography

## The four answers

**What can I always do?** Drag the hull to a snapped one- or two-hex course, spending one of three energy, or press Coast to drift one hex along the present heading for free. A card can also be burned for its printed action. Every opening hand has a legal course, and the forecast shows the result before commitment.

**What does moving cost?** Three energy is shared by cards and courses. A move card costs its card cost, and a normal drag costs one. Coast costs no energy but cannot turn. A move changes the heading, leaves a wake, and uses the card or energy that could have been damage or shield. The choice is visible in the hand and in the energy counter.

**Why invest in position?** A wake is a two-turn ribbon. A foe standing on it is scorched, and cards can extend it, detonate it, teleport back to it, or tow foes onto it. Side-fire and crossing cards hit harder from the right angle. A corner is not a win because pressure begins on turn 7, and the best wake turns put the ship where a foe will finish rather than where it is now.

**How do I read enemies that move too?** Each foe has a printed wish, a heading arrow, a pale dashed next position, and an exact firing result in the forecast. End Turn uses the same resolver as the preview. The current enemy course is exact, while only a type hint is promised beyond it, so I can bait a rammer or lay a ribbon without solving the whole fight on turn one.

## The chosen heart

The five candidates were Wake Cartography, Hand as Helm, Gravity Rings, Collision Choir, and Future Course Cards. Hand as Helm made card order steer the hull but made a draw change the controls. Gravity Rings gave a strong slingshot but let the board rule swallow card identity. Collision Choir made a funny chain reaction but rewarded parking hulls together. Future Course Cards made a deep timeline and too much reading. Wake Cartography won because one drag stays simple while the board remembers it, giving the most distinct turns: route for damage, route for safety, ignite old route, tow into route, or burn the route for a burst. It also weighs the research pages’ unbuilt whirlpool and self-steering enemy ideas without hiding orders.

## Turn and numbers

The board is 11×9. The ship has 30 hull, three energy, and five cards. A normal move reaches any unoccupied one- or two-hex snapped end and leaves wake on crossed hexes. Coast follows the current heading one hex. Cards cost 1 unless shown otherwise. End Turn first scorches foes already on wake, ages it, moves every living foe, scorches new wake occupants, then fires enemy wedges. Shield absorbs ordinary damage and resets at the new turn. Pressure is five unavoidable hull damage at the end of every turn from turn 7 onward. Foes have no random hidden order.

A signal hit is 2, or 6 after moving this turn, and marks its target for +2 on the next hit. Wake Cut moves two and scorches crossed wake. Swing Fire turns and fires a side arc for 5. Brace gives 6 shield, plus 2 on wake. The build cards are deliberately unlike one another. Brand is 3, or 11 on wake, and extends a ring. Retrace moves to wake and hits nearby foes for 2. Afterglow extends wake life. Wake Burst costs 1 and deals 10 beside wake, 1 elsewhere. Crossfire turns and deals 8 from a side, 3 otherwise. Pursuit deals 5, or 10 after moving. Towline pulls and deals 8. Keel Shot is a straight line for 8. Mooring rewards a hold with 8 shield and 8 to foes on wake.

First Light has a rammer, orbit ship, and gunner at 18–22 hull. Crosscurrent has five movers at 12–16 hull with four wishes. The Loom has a 28-hull weaver and three escorts at 8–10 hull. Rammers close and bite, orbit ships sidestep around the ship, gunners maintain range, sweepers cross the board, and the weaver homes on the nearest wake. Their next positions and wedges are shown.

## Builds, artifacts, and cuts

**Wakewright** extends, places, and detonates wake. Its growth has no ceiling because every extra tile is another Brand, Burst, or Retrace trigger. **Harrier** changes heading and crosses targets for side damage. Its growth is repeated crossings and Pursuit bonuses. **Anchor** pulls foes, makes wells, and converts a held tile into shield and counterfire. Its growth is the number of enemies sharing one route. `Crosswake`, `Dragnet`, and `Slipstream` bridge these pairs. Six artifacts change wake power, side range, energy, wake damage, or pull distance. The starter is ten plain, slightly weak cards.

I cut hidden enemy orders, full two-turn exact foresight, a separate movement currency, and core collision damage. Hidden orders made arcs guesswork, full foresight solved the fight, a second currency made movement an afterthought, and collision damage made crowding the safest answer. The wake is the persistent object and the source of the laugh instead.

## Bench, final quick run

`node _bench/bench.mjs freec --workers 2 --seconds 50 --runs 6 --beam 8 --depth 8 --fights first,hard,boss --decks starter,wakewright,harrier,anchor,bridge --players best,still,adrift,greedy`

| fight/deck | player | won | lost hull | turns | moved | same plan | good plans |
|---|---:|---:|---:|---:|---:|---:|---:|
| first/starter | best | 100% | 6.7 | 8.0 | 100% | 0% | 2.5 |
| hard/starter | best | 100% | 4.5 | 7.8 | 100% | 10% | 2.9 |
| hard/starter | still | 0% | 30.0 | 11.0 | 0% | — | — |
| hard/starter | adrift | 0% | 30.0 | 7.5 | 0% | — | — |
| hard/wakewright | best | 100% | 9.7 | 8.5 | 90% | 0% | 2.4 |
| hard/harrier | best | 100% | 0.0 | 6.0 | 92% | 0% | 3.3 |
| hard/anchor | best | 100% | 2.5 | 6.3 | 97% | 3% | 2.0 |
| boss/starter | best | 67% | 14.2 | 8.3 | 90% | 18% | 2.6 |
| boss/harrier | best | 100% | 10.0 | 4.2 | 92% | 0% | 3.3 |
| boss/bridge | best | 100% | 4.5 | 5.2 | 90% | 0% | 2.7 |

The best turn I saw was a Harrier crossing. I dragged through a foe’s dashed landing, fired Crossfire from the new side, then used Pursuit while the old wake scorched the rammer. The rammer’s announced bite slid past, the gunner lost its angle, and one route did three jobs.

The weakest thing is Wakewright’s setup tax. Its strong line still averages 8.5 turns in Crosscurrent, while Harrier and Bridge reach 6 or fewer. With another week I would give Wakewright one more move-and-ignite card, add a second boss pattern that attacks old wake, and tune The Loom so starter wins are rare but teachable. The page still needs sound and a post-fight reward screen.
