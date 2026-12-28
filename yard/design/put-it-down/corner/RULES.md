# Corner: the piano has to go round the turn of the stair

The landing from above, on six-sided tiles. The piano lies on three in a line, STRONG at the keys and QUICK at the tail. They came by the grey stair and
leave by the yellow one. `index.html` is the toy, `node build.mjs` writes it, `node test.mjs` proves it, `node players.mjs 40` lets five kinds of player try it.

## The four questions

1. **Always, whatever I drew:** drag either end one notch round the other, or drag the middle and both walk one step. That alone, looking two turns ahead, wins 21 of 40 first fights and 3 of 40 hard ones.
2. **What it costs:** the same breath as the cards. Each of the two has 2 a turn; a notch costs 1 from whoever moves, a step 1 from each, a card 1 from its owner. A turn spent hitting is a turn not spent leaving, and the weight grows.
3. **Why build around it:** a swing carries and strikes at once. With MOMENTUM each notch hits harder than the last until you turn back, so the way out is chosen for its turns; with chairs a swing throws furniture; with words the people it touched are talked down.
4. **Reading them:** each person's walk, pull, grip and chair is drawn on the board where it will happen, and redrawn while a finger holds the piano. It is `step()` on a copy. The number on a badge is what it takes, its colour whom they are after.

Always: they come after the piano, and the weight takes its share. Never: chance after the hand is dealt. All wins share the last move, lined up with the yellow stair and two steps down it.
Safe to wait: nowhere for long. The weight takes 1 more breath each turn and nothing saves it, so nobody lasts past turn 7.

## A turn

1. Five cards. STRONG has 2, QUICK has 2. Everybody shows what they will do.
2. You, in any order, with UNDO back to the start of the turn:
   - **A notch.** One end swings a sixth of a turn about the other. It crosses two tiles, the middle one. A person there is pushed on; STRONG takes 1 from them, QUICK nothing. With nowhere to go they duck under and lose 2 more. A chair is pushed on; with nowhere to go it stops QUICK, and STRONG breaks it.
   - **A step.** The whole piano one tile in any of six directions. It pushes as QUICK does.
   - **A card.**
3. END TURN: the people act, one after another. A pull needs free tiles: a chair or somebody else in the way stops it. Then the weight: 1 on turn one, 2 on turn two.

Won: the piano lies on the yellow stair. Lost: it lies on the rug when the turn ends, or the 22 breath are gone. Whoever gives up goes home.

## The people

| Shape | Wants | Patience, steps | Does |
|---|---|---|---|
| green square | it here | 9, 3 | pulls the piano one move nearer the rug: a swing or a step |
| purple triangle | quiet | 7, 3 | goes to the one of the two that the badge names: 5 breath |
| yellow circle | a ride | 6, 3 | takes hold of an end: its notches cost 1 more, 3 breath a turn; each notch of it takes 1 more from them |
| teal diamond | a seat | 7, 1 | puts a chair where the shortest way out would sweep; at most 5 stand |
| red six-sided | to own the floor (boss) | 16, 4 | is never pushed: the piano stops at him. In turn: rolls the rug out three moves from you and goes to the stair; pulls twice; argues for 5 |

`first`: square, triangle. `hard`: square, triangle, circle, diamond. `boss`: six-sided, triangle. Four landings, chosen by the seed.

## The decks

- **plain** (10): two each of WIDE SWING (one notch when the second has no room), HEAVE, STRIDE, A QUIET WORD, one ELBOW, one FEET APART.
- **swing** grows by MOMENTUM: BOTH ROUND, WHIRL, SECOND WIND. **talk** grows by PATTER and by people who come to help: TELL THEM ALL, GIVE US A HAND, ONE MOMENT. **chairs** grows by BARRICADE and BOWLING: PUT A CHAIR, KICK.
- Between two: SO SORRY (swing, talk), DO SIT DOWN (talk, chairs), BOWLING (swing, chairs).

## Who wins, of 40 fights each

| | straight for the stair | rid of them, then the stair | lose least this turn | looks two turns ahead |
|---|---|---|---|---|
| first, plain | 53% | 68% | 0% | 100%, turn 4.3 |
| hard, plain | 25% | 45% | 0% | 98%, turn 4.5 |
| hard, swing / talk / chairs | 50 / 10 / 18% | 43 / 48 / 18% | 0% | 100 / 100 / 98% |
| boss, plain | 18% | 13% | 0% | 50%, turn 4.8 |
| boss, swing / talk / chairs | 18 / 18 / 13% | 18 / 50 / 35% | 0% | 33 / 93 / 90% |

The one that looks ahead does not see the cards to come.

## Cut, and why

- **Free angles.** A notch can be named, counted and foreseen; a free angle has to be measured. The hand still turns the piano freely, and it settles.
- **Winning when nobody is left.** Then knocking them about was the best plan in every fight, and the stair did not matter.
- **Hits for free.** When each notch took 1 or 2 from whoever it met, swinging to and fro won 88% of hard fights.
- **Saving breath against the weight.** A wall of chairs then stood for 29 turns.
- **A breath for each of the two.** One number to watch instead of two; what they can spend is still their own.

## Weak

- The boss is too hard for the swing deck: he cannot be pushed, and that deck does little else.
- On turn one most people are too far away to do anything; the fight begins on turn two.
- With talk, the way to win is to empty the landing first, and the piano's place matters less.
