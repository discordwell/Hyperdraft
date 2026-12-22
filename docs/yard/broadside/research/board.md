# The board: what a ship with momentum should sail on

**Short answer:** hexes underneath, a free-looking drag on top. Six headings, speed 1 to 3, each end position a ghost the drag snaps to. No walls: a current carries strays back.

Numbers in brackets point to Sources. "My count" is arithmetic. "My test" is a rough simulation: hexes, speed changes by 1, one 60° turn per move, enemy moves announced, simple bots, nobody dies, 60 fights of 8 turns per setup. Trust the direction, not the decimals.

## The boards compared

| Board | Real choices per turn | Arcs and reading | Phone and drag | For a search player |
|---|---|---|---|---|
| Square grid | 25 tiles for a 3-step walker without facing (my count) | 90° arcs are easy; diagonals need a 3:2 cost [1] | Good | Finite, easy |
| **Hexes with facing** | **8, 15 or 12 ends from speed 1, 2 or 3 (my count)** | 60° arcs fall on whole hexes | Good if the drag snaps | Finite, easy |
| Free movement, fixed templates | 15 (X-Wing), 16 (TIE) [2] | Edge cases need measuring | Good; the finger hides fine aim | Finite moves, endless positions |
| Free movement, cone | Endless, few that differ | Same | Same | Must be sampled |
| One line | A handful | Best of all | Best of all | Trivial |
| Rings round a planet | About 4 (in, out, ahead, hold; my estimate) | Ring is clear, range across the planet is not | Round board wastes a wide screen | Finite, easy |

A scrolling board is an edge rule and fits any of these. I found no well-reviewed turn-based game of ring combat, so rings are unproven, not refuted.

## What to take

1. **About 15 end positions per ship.** X-Wing gives a fighter 15 manoeuvres, each a speed and a bend [2]. Our hex rule gives 8 to 15 without a list to learn. *For us:* draw every end as a faint ghost when the ship is touched.

2. **One drag is the whole order.** SteamBirds: pull the arrow from the plane's nose; direction is heading, length is speed, guns fire by themselves [3]. Its designer says casual players learn the basics "in 30 seconds" [4]. *For us:* drag the ship, the ghost snaps, cards change which ghosts exist.

3. **Speed and guns drink from one tank.** Prisma Duel, a browser game: "A long drag is a fast run with nothing left to charge with; a short one is a tight turn that fills the capacitor." [5] I found no player verdicts on it. *For us:* the strongest answer to question 2, visible in the drag itself.

4. **Three stances instead of a move tax.** Flotilla: attack move does both; flank is faster with guns off; focus fire shoots faster and barely moves [6]. *For us:* the fallback if a power bar proves fiddly.

5. **A current, not a wall.** Full Thrust slides every ship and object back when the fight nears the table edge [7]. A Cobalt Core player asked for "a magnetic pull that moves them back to the center" against endless dodging [8]. *My test:* pushing ships 2 hexes inward beyond 5 hexes from the centre left almost nobody without a move, though some ends merge near the rim. The player's broadside bore in 76–86% of turns, against 56–72% on a walled 15 by 9 board. *For us:* draw the current and include it in every ghost.

6. **Broadsides as two 60° wedges, borders included.** That covers 18 of the 36 hexes within range 3 (my count). Leave the borders out and only 6 remain. *For us:* bow and stern are the blind half.

7. **Few attack shapes, each drawable.** Into the Breach's need to be readable forced "Three attack types", straight-line attacks and enemies with fixed health, weapon and movement [9]. *For us:* side wedge, bow line, thing-in-the-water.

8. **The enemy who sidesteps.** In Cobalt Core "some enemies dodge your first attack each turn and then you have to hunt them down" [10]. *For us:* an enemy whose announced move changes once, by a printed rule, when fired on.

9. **Where you moved is how you attacked.** Hoplite fits 79 hexes on a phone; stepping from beside an enemy to beside it again stabs it [11]. *For us:* raking fire, meaning a shot for passing a stern, on cards and artifacts.

10. **Momentum players laugh at.** Star Wars: Armada's ships go "slowly but inevitably away from where you REALLY NEED IT TO BE like a cow on ice" [12]. *For us:* next turn's drift always drawn as a pale second ghost.

## What went wrong elsewhere

- **Endless circling.** Ace Patrol: "both of you flying around in circles for multiple moves" [13]. Star Hammer: "You'll end up just going around in circles or "S" curves" [14]. Wings of War: "we wound up circling each others' planes much more than actually shooting" [15]. *Cause (my inference):* equal ships, an empty board and one best arc. My test did not reproduce it: with moves announced, the best move repeated the last turn and speed in 6–36% of turns. Announced moves and rocks are the likely cure; test it on each toy.
- **Slow is too often right.** SteamBirds tips say "Pull throttle all the way back" and trail "at the slowest speed you can" [3]. *Cause (my inference):* speed bought only distance.
- **The handle leaves the screen.** "I keep accidentally getting the command markers stuck out of bounds, so I can't grab them anymore." [16] "You can't steer, so you just die." [3] *Cause:* the control sat at the arrow's far end, and the edge killed. Start every drag on the ship.
- **A wall that helps.** World of Warships ships "do full turn into the border without barelly losing speed"; a 75% engine cut did not end the complaint [17]. *My test:* on 15 by 9 with walls, the edge removed moves in 35–50% of turns at top speed 3, and 15–18% at top speed 2.
- **Wrap-around.** One designer finds "sometimes players forget about the other side of the map" [18]. Skip it.
- **Unseen enemy arcs.** SteamBirds: "What are their arcs of fire? Their ranges?" [3] Battlestar Galactica Deadlock: "There's no way to tell what enemy firing arcs are" [19].
- **A preview that lies.** Phantom Brigade: "The game shows you the plan, not the outcome of the plan." [20] A modder found BattleTech's move preview and its attack traced from different heights, so a promised shot could fail [21]. Use one piece of code for both.
- **Tiny handles, many clicks.** Leviathan: Warships: "Sometimes it takes a few taps before you get ahold of the right handle." [22] Deadlock: "a single turn involves more than fifty mouseclicks", before group orders came [19]. Frozen Synapse's always-visible buttons hid "3 quarters of the playing field" on a handheld [23].
- **Movement that does not matter.** Atlantic Fleet gives away the firing solution, so for one critic "any notion that maneuvering your ships matters at all evaporates" [24].
- **Full 3D.** Flotilla's controls felt like "trying to pilot a radio-controlled helicopter with someone else's feet" [6]. Draw in 3D, play on a plane.

## Size and touch

- **Without any edge**, my test's fights wandered 10–12 hexes in 8 turns at top speed 3, and 5–6 at top speed 2, with 2 to 6 ships.
- **With the current**, nine fights in ten stayed inside about 11 by 10 hex widths (top speed 2) or 12 by 13 (top speed 3).
- **On the phone**, leaving 110 px for cards and tilting the camera so depth shrinks to 0.6, that is about 47 px per hex at top speed 2 and 36 at 3 (straight down, 28 and 22). On the desk, with 230 px for cards, about 117 and 90.
- **So:** make 2 the normal top speed (always 8 ends) and let a card or engine buy 3 (up to 15). Tilt the camera.
- **Only the ship needs a 44 px target.** Ghosts may sit closer because the drag snaps. Let the ghost run ahead of the thumb.
- Move the camera between turns, never during a drag.

## The four questions

1. **What can I always do?** Drag the ship to one of its 8 to 15 ends, and fire the side that bears. A hand with no movement card still has a turn.
2. **What does moving cost?** Not a card and not an action: speed takes power from the guns. Going slow must have its own price, or slow wins as in SteamBirds. Make a slow ship easier to hit.
3. **Why invest in position?** Half the hexes in range are blind, so each new end position is worth damage. Sell ends: a second turn in a move raises 15 to 29 (my count), a stern slide adds new ones, and raking fire pays per pass.
4. **How do I plan against movers?** Show each enemy's end ghost, its arc there and the exact result, for this turn only. For the turn after, shade its possible ends and promise nothing. Phantom Brigade players split on full foresight: "There is zero suspense" against "Into the Breach is build on you knowing what the enemy does" [25]. The unpromised second turn is my way between them.

## One idea nobody has built

**The whirlpool.** I found no game that does this, and I have not tested it. The board turns. After each turn everything loose (mines, wrecks, rocks, spent torpedoes) moves one hex clockwise along its ring, and anything too far out is also dragged in. Ships under power hold their course; a ship that cuts its engines rides along for free. One rule then does four jobs: it replaces the edge, breaks the circling, makes upstream a place worth fighting for, and turns a mine laid upstream into a slow torpedo you can read three turns ahead. Cards reverse the whirl, quicken it, or stop it for a turn. It needs no words: the rocks are already moving.

## Sources

Not reached: TouchArcade, BoardGameGeek and NeoGAF threads, and app-store reviews of SteamBirds. SteamBirds Alliance is a real-time shooter, so nothing here comes from it.

1. bgdf.com/node/12325
2. Rulebook, p. 28: cdn.1j1ju.com/medias/a0/76/48-star-wars-x-wing-miniatures-game-rulebook.pdf
3. Player comments: jayisgames.com/review/steambirds.php
4. lostgarden.com/2010/02/05/steambirds-why-indie-games-are-good-for-fans/
5. prismaduel.com
6. en.wikipedia.org/wiki/Flotilla_(video_game)
7. Section 3.8: laranzu.id.au/fullthrust/rules/ftremixed-a4.pdf
8. steamcommunity.com/app/2179850/discussions/0/5958906231740152524/
9. Slides: media.gdcvault.com/gdc2019/presentations/Into%20the%20Breach%20Postmortem%20Final.pdf
10. gamedeveloper.com/design/how-cobalt-core-makes-movement-as-exciting-as-fighting-in-its-roguelike-deckbuilder-combat
11. the-art-of-x.writeas.com/game-breakdown-hoplite
12. shutupandsitdown.com/review-star-wars-armada/
13. steamcommunity.com/app/244070/reviews/
14. steamcommunity.com/app/337680/reviews/
15. boardgamereviewsbyjosh.com/2011/04/wings-of-war-dawn-of-war-review.html
16. kongregate.com/games/weasello/steambirds/comments
17. steamcommunity.com/app/552990/discussions/0/2796124750786190793/
18. bgdf.com/forum/game-creation/mechanics/wrap-around-world-vs-traditional-maps
19. steamcommunity.com/app/544610/reviews/
20. steamcommunity.com/app/553540/discussions/0/3787002282775457346/
21. steamcommunity.com/app/637090/discussions/0/1732089092456354886/
22. androidpolice.com/2013/05/08/leviathan-warships-review-you-wouldnt-buy-a-speedboat-with-a-hole-in-it-right/
23. gamedeveloper.com/business/frozen-synapse-prime-our-recreation-and-some-of-the-challenges
24. hardcoredroid.com/atlantic-fleet-review/
25. steamcommunity.com/app/553540/discussions/0/3015689818919694470/
