# Beam

The piano is a beam with a man at the lower end and a woman at the upper. A fight is won when nobody on this floor wants it put down any more, and lost
when one end touches the floor. How high each end is held is all the health there is, and the difference between the two is the weapon.

## Four answers

1. **What can I always do?** Take hold of either end and pull it up or down. Each step costs that person 1 strength.
2. **What does tilting cost?** Strength not spent is what holds the weight at the end of the turn. A throw is paid with arms that then do not hold, and
   whoever was thrown climbs on again at the end where he fell, and weighs there.
3. **Why build around it?** The further one slides, the more it costs him, so weight on the piano is ammunition. One deck sends the same people to and
   fro, one loads the piano with boxes, and one wants it level and full, and plays.
4. **How do I read them?** Each shows where he will be: a pale shape on the piano, an arrow, a dotted way along the floor. A dashed piano shows where it
   will hang after the turn, red if that is on the floor. Under each mover squares of weight stand over dots of strength; a square with no dot is red.

**Always or never.** Always: something is made to slide, except in the music deck. Never: they lower an end onto the floor themselves.
**What all wins share.** Long slides from the high end. The good player throws somebody in 6 turns of 10 and rests in the others.
**Where it is safe to wait.** Nowhere for long. Waiting on a level piano is safe for a turn or two; people grow heavier, boxes pile up, and arms tire.

## A turn

He has 4 strength, she has 3. Five cards. Drag the ends and play cards in any order; each takes effect at once. Then END TURN:

1. The people of the floor do what they showed, one after the other.
2. Each end is weighed: the piano 2, and 1 more every fourth turn, and whatever is on that half. The middle place weighs on neither. For each weight that
   finds no strength left over, the end sinks 1. On the floor: lost.
3. What cannot hold on at the new slope slides.
4. Strength comes back, five new cards.

**Sliding.** The slope is the difference in height. A box goes at 1, the Sitter and the Piler at 2, the Listener and the Keeper at 3, the Child at 1.
Whoever goes, goes until somebody or the end stops him. If he runs into somebody, both lose as many as he came far, and the other lets go too. If he
falls off, he loses as many as he came far, and so does everybody who stands on the floor there. Nine places; heights up to 7; both ends begin at 4.

## The people

| | wants | does | asks |
|---|---|---|---|
| Sitter, round, weighs 2 | to sit | gets on, sits, and is 1 heavier each turn up to 4 | throw him early, or let him load the gun? |
| Piler, square | a shelf | puts a box on, walks to the other end, and so on | tip it to the other side each turn |
| Listener, tall, weighs 2 | to hear it | goes 3 places towards the higher end | go steep in one turn |
| Child, small, weighs 1 | to jump on it | runs to the other end, jumps there for 3 more | slides at once, but which way? |
| Keeper, broad, weighs 3 | it on his planks | lays a plank under his end, so that the floor is nearer; every third turn, and when he is alone, he walks across | do not lower that end; drop things on him, each takes a plank away |

If the piano slopes too steeply for somebody at its low end, he does not get on: he hangs from that end, weighs the same, and nothing slides him off.

`first`: Sitter 26, Piler 22. `hard`: Sitter 34, Listener 32, Piler 28. `boss`: Keeper 44, Child 18, Piler 20.

## Cards

Plain: Heave ×2, Give way, Shove, Brace; Hoist ×2, Dip, Startle, Foot in. **To and fro** adds Shoulder in, Seesaw ×2, Swing, Wax (grows: each slide
counts 3 further). **Boxes** adds Toolbox ×2, Round again, Slam, Straps (grows: more boxes, more for each). **Music** adds Level, Play ×2, Straps, Tune
(grows: each level turn is worth 1 more). Seesaw serves the first two, Straps the last two, Foot in the first two. Texts and costs are in `rules.mjs`.

## How often who wins

Plain deck, 40 deals each, `node table.mjs 40`. In brackets the turns of a win.

| | first | hard | boss |
|---|---|---|---|
| lazy: hold it up and wait | 100% (5.7) | 0% | 0% |
| lazy: never tip it by more than one | 98% (5.6) | 0% | 0% |
| lazy: one way, and leave it so: to him / to her | 98% / 100% | 25% / 0% | 3% / 0% |
| looks two turns ahead | 100% (4.3) | 75% (5.8) | 80% (4.3) |

With a built deck, 30 deals: to and fro 97% hard, 63% boss; boxes 100% and 100%; music 100% and 100%, in 4 to 6 turns.
In 40 hard fights it used both people in 7 turns of 10, and ended its turn level in 2 of 10, sloping by 1 or 2 in 6 of 10.

## Weak

- The first fight is won by any plan. It teaches and does not test.
- Against the Keeper the plain deck wins in four turns, while there are others to throw at him, or loses slowly after ten.
- The lazy slope to him wins a quarter of the hard fights; in the music deck six of ten.
- Everybody thrown onto one end is lost one turn later, and the picture only shows the turn that comes.
- Boxes and music are too strong. To and fro is the most fun to watch and the weakest.

## Cut

A fixed slide of so many places a turn (nothing ever met anything). A turn lost by whoever fell (no pressure). A Piler who stays at one end (nothing far
enough away to hit her with). Pulling that weighed 3. Health for the movers beside the heights.

## Files

`rules.mjs` the rules; `page.html`, `page.js`, `lesson.js` the page, made into `index.html` by `node build.mjs`; `players.mjs` the players; `table.mjs` how
often they win; `trace.mjs` one fight in words; `test.mjs` the proof. Keys: 1 to 9 a card, Q A his end, O L hers, E ends the turn, Z takes back.
