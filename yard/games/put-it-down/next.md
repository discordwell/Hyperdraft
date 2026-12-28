# Where Put It Down stands

For whoever leads it next: read this, then `own.md` (the rules and why they are so), then `under.md` (the story and the acts that are not
built), then `hands.md`. Last touched as the round of 28 December 2026 closed.

## Where it stands

- **Two acts of three, floors 1 to 26 of 40.** Floors 1 to 13 in the morning, up to the broken lift (two ways of that fight). Then the afternoon: the siesta
  on floors 14 to 20, where some sleep on the lid; washing day on 21 to 25, where the lid is wet and people slide a rung sooner; and on 26 the corner a grand
  piano does not go round, won by getting it round or by sending everybody home. A long opening, a lesson, two difficulties, a desk and a phone held
  sideways, a wiki that knows both acts. `own.md`, "The second act", says why each of it is as it is.
- The people of the second act are the seven of the first in new places. No key and no thing is kept back for it.
- A run saved by an older build opens and goes on where it stood; the play-through check carries saved fights over.
- What new players ran into is in `hands.md`, numbered for good. Three of them played whole runs of the first act: the desk and
  the phone won twice each on Regular; the one on Hard, who had read the wiki first, lost at the lift and won the second run. **Nobody new has played the second.**

## Whole runs counted by program (rules of 35538cea22)

| Player | | Runs | Past the lift | Past the corner |
|---|---|---|---|---|
| a first run by somebody who knows such games (`genre`) | Regular | 240 | 48 of 100 | 43 |
| the same | Hard | 200 | 8 | 7 |
| the strongest program (`knows`) | Regular | 106 | 82 | 77 |
| the same | Hard | 90 | 26 | 21, a rough number |

What stopped them, group by group, is in `own.md`. On Hard the first act stops a first run: all of 92 lost ones of 100 ended by floor 13. **No number of the
balance is changed until the owner's page about it has come**, and Hard's first act is not made harder by anybody.

## What is open, in this order

1. **New players for floors 14 to 26:** one on Regular, one with a phone, one on Hard. They need a run that gets there; a save that stands before floor 14 is
   made by `players/upstairs.ts keep`, and `yard/tools/hands` begins from it (`KEPT`).
2. **New faces.** The five of `under.md` for the afternoon (the student with the trumpet, a grown man of about twenty; the woman with the pegs; the man with
   the dog; the painter; the one with the carpet) are painted, and not begun as rules nor behind a switch. The trumpet and the pegs first: these two change
   where people stand, which is what the game is about. Whoever comes up a third time will miss a new face before anything else.
3. **A second and a third end of the act:** the wardrobe and the burst pipe. With the corner alone a run can be built for it from floor 1.
4. **Pieces that are simply good for anybody** and change what a deck wants, without naming a kind of key: strength not spent this turn is there next turn; black
   keys that were not pressed stay in the hand; whoever is next behind the door comes a turn later. Two or three of them, then see whether new players find
   something in them by themselves.
5. **Three keys to look at.** Crate Under It asks for nothing and is right every time: it should ask for something, and no key gets weaker in what it does
   for that. A rare key for one great turn is missing: from now on, when a throw sends somebody home, you may throw once more, or something wilder. The middle seat
   has too few keys to be a way of its own: three more, or it stays a spice.
6. What is open in `hands.md`: 32 to 37 first. `later.md` for ideas none of which is begun.
7. Floors 27 to 40.

## Pictures

`pictures.md` has the list. All of the siesta, washing day and the corner is there, a whole floor in the heat, the view beside the stairs in the afternoon (`map.far.noon`), and the landing
beyond the corner on the last page (`bg.corner.round`; on a phone his lit window is above the page's edge). The five new people are painted as far as `stands`, `puts` and `slides` go
(the dog: `stands`, `walks`, `sits`, `jumps`), with what they leave on the lid (`lid.peg`, `lid.paint`, `lid.rug`). No rule knows them, so nobody meets them: whoever writes one finds the pictures
by their keys. They were looked at in a fight at the places of others, on a desk and on a phone; what lies on the lid only laid over it by program, where the turquoise paint is the weakest on the blue. Not painted: their `falls`, `struck`, `lands`, `climbs`, `walks` and `stands.waits`, and all of the wardrobe and the pipe. The old man in yellow is at the broken lift; at
the corner's rail he is not drawn.

## What is weak

- A first run on Hard wins too seldom, and the first act is why.
- Six of ten ordinary fights of the second act cost a good deck nothing. The whole floors and the corner cost something.
- The corner stopped none of 101 runs of the strongest program that met it; on Hard a deck about the middle seat, or the plain first ten, hardly gets round.
- Music that stays (Keep Playing, then Encore) grows by itself: a program that likes it comes to the corner with six of them. See `hands.md`, "Great turns".
- On a phone four people at one end cover two faces with their signs, and what somebody says can lie on the last small head behind the doors.

## What to know before touching it

- **What the page shows before a press is what happens.** All of the turn's end is drawn beforehand by the function that does it. The one number that broke this
  (`hands.md` 50) had been worked out a second time in the page. Never do that: ask `fight/beam.ts`.
- What is strong may be found from the start of a run; its rarity is its price. So nothing is kept for a later act to curb it.
- That the lift works, and who hung the sign on it, is never said and need not be. No new person is a child, and no child is thrown about in a new picture.
- Regular was left where it is by decision. If it is ever turned: the floors before the ninth.
- One person's way of playing is not a rule: the way to win the lift is found by most in their first turn, and one looked for it for four.

## What was tried and did not work

- The lift with other numbers than eight squares and four who weigh 3, 3, 2 and 2: seven and nine took ten turns, with fewer people trying every
  rung was enough (`own.md`).
- Everybody wanting it twice as much after the lift: 77 of 100 came round the corner. They begin again lower on floor 14 (a little less than on floor 11), and
  the piano weighs more instead: 86.
- Counting how hard it is from a run played by mouse. It says nothing; programs count, players say what is wrong and what they cannot tell.

## Counting and playing it by program

From `yard/`, with `pnpm install` done:

- `node games/put-it-down/players/floors.ts 90 genre regular 1101`: 90 whole runs from seed 1101, and what each floor costs. The seeds of the table: `genre` 1001 to
  1060, 1101 to 1190, 1201 to 1290, on Hard 1001 to 1200; `knows` 1001 to 1106, on Hard 1001 to 1090.
- `node games/put-it-down/players/upstairs.ts keep FILE 100 genre regular 1001`, then `… play FILE genre 1`: the second act alone, from the doors of whole runs.
- `players/fights.ts`: single fights; `keys.ts` and `worth.ts`: what a key is worth. When a key is new, `worth.ts` has to be told of it.
- `pnpm yard heads --game put-it-down`: whole runs by the players in `players/run.ts`; how the tables are made: `docs/yard/players/README.md`.
- A person's run: `yard/tools/hands` (its README). `KEPT=save.json` begins it from a save.

## What surprised

- The preview is hardly ever wrong: in five whole runs by hand one number was. Keep it so; it is what the game rests on.
- An end that lies on the floor is carried by nobody. Every card that puts one there makes the deepest pull free.
- New players read the lift's squares at once and win it; the game loses them, on Hard, on the three floors before it, when no rung is left to spend.
- `pnpm wiki:check` reads only games that stand on `packages/core` and stops at this one. This wiki's own test is in
  `client/test/pages.test.tsx`: every key, person and stop has its page, and no link leads nowhere. Nothing holds its sentences against played fights yet.
