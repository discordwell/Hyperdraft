# Where Put It Down stands

For whoever leads it next: read this, then `own.md` (the rules and why they are so), then `under.md` (the story and the acts that are not
built), then `hands.md`. Kept as the work goes on; last touched 28 December 2026, 00:25 UTC.

## Where it stands

- Act 1, thirteen floors, is whole: seven people, two ways of the last fight at the lift, a long opening, a lesson, two difficulties, a desk
  and a phone held sideways, a wiki. A run ends at floor 13 of 40.
- What new players run into is in `hands.md`, numbered for good.
- Being built, on the branch `pid/afternoon`: **the second act, floors 14 to 26, the afternoon.** First with the people there are: half of
  them asleep on the lid at siesta, wet stairs on washing day, and the corner on floor 26 that a grand piano does not go round. Then five new
  people, behind a switch until they are painted, and two more ends of the act. Why it: whoever plays for the tenth time has met everybody
  and both ways of the lift, and the last page says that the rest is not built.
- The pictures it needs, most wanted first: `pictures.md`. The painter has the list. Until one comes, something that is there stands in its place.

## What is open, in this order

1. The second act: run of two acts, siesta, washing day, the corner. Then the five new people, the wardrobe, the burst pipe.
2. New players: one who knows such games on Regular, one with a phone, one who has read the wiki and plays to win on Hard.
3. Whole runs counted by program before and after the second act (how, see below), and Nobody Saw That+ by itself (`hands.md`, great turns).
4. Two or three new things that are simply good for anybody and change what a deck wants, without naming it. Ideas: strength not needed this
   turn is there next turn; black keys not pressed stay in the hand; whoever is next behind the door comes a turn later.
5. What is open in `hands.md`; `later.md` for ideas none of which is begun.

**No number of the balance is changed** until the owner's page about it has come.

## What to know before touching it

- Runs that wait (saved fights) must fit the next build. `players/` carries them over in the play-through check.
- Regular won 46 of 100 and was left there by decision. If it is ever turned: the floors before the ninth.
- What is strong may be found from the start of a run; its rarity is its price. So nothing is kept for a later act to curb it.
- That the lift works, and who hung the sign on it, is never said and need not be.

## What was tried and did not work

- The lift with other numbers than eight squares and four who weigh 3, 3, 2 and 2: seven and nine took ten turns, with fewer people trying every
  rung was enough (`own.md`).
- Counting how hard it is from a run played by mouse. It says nothing; programs count, players say what is wrong and what they cannot tell.

## Counting and playing it by program

From `yard/`, with `pnpm install` done:

- `pnpm yard heads --game put-it-down`: whole runs by the players in `players/run.ts`; `node packages/run/bin/runs.ts --game put-it-down`: who stopped them.
- `node games/put-it-down/players/fights.ts`: single fights; `floors.ts`: what each floor costs; `keys.ts` and `worth.ts`: what a key is worth.
- The same first-timer as for every game is `players/genre.ts`; how the tables are made: `docs/yard/players/README.md`.
- A person's run: `yard/tools/hands` (its README).

## What surprised

- The preview is never wrong: over a whole run by hand every number came as it was shown. Keep it so; it is what the game rests on.
- An end that lies on the floor is carried by nobody. Every card that puts one there makes the deepest pull free.
