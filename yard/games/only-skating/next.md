# Only Skating: for whoever carries it on

One page, kept as the work goes. What the game is and what the owner asked for stands in [own.md](own.md), what new players ran into in [hands.md](hands.md), what waits in
[later.md](../../../docs/yard/only-skating/later.md). How a game is made: [`docs/yard/HOW.md`](../../../docs/yard/HOW.md); the faults that come back: [`docs/yard/AGAIN.md`](../../../docs/yard/AGAIN.md).

Last changed: 28 December 2026, 03:37 UTC.

## Where it stands

- **The trunk is `yard-trunk`;** `skate/main` is kept equal to it. Every batch that plays through goes onto it the same hour and is what one can play.
- **In work:** new players carry whole runs through by hand (a desk on Regular, a wiki reader on Hard, a phone held sideways), and one builder mends what they write down while they play
  (branch `skate/hands`). Beside it the one large thing for somebody's tenth run is being built (branches `skate/round` for the rule, `skate/lap` for its moment on the page).
- **The measure for "it has to be earned" is there for this game** (27 December): nothing breaks it any more, and nothing pops. So no strong card is made weaker, and one find is added that lets a line
  go round. How hard Regular and Hard shall be, the owner has not said yet; those numbers rest.

## What is open, in this order

1. The points in [hands.md](hands.md) that are not struck out: what is wrong, then what nobody can tell, then what looks unfinished.
2. The one large thing: one rare find, to be met from the first offer on, with which one kind of trick does not fade, neither its points nor the cards and energy it gives. With two more finds the line goes round without end, which
   nobody had to earn when commons did it. The stop at 30 cards a turn goes with it. Meant: together in at most one run of ten by the end of Act 1, in a third to a half by the Last Park, among players who go for it.
   Its rule and its moment: docs/yard/only-skating/round.md. Counted before anything was built: nothing goes round without it, no card does it alone, three finds and a deck of about nine do. It must also pay for somebody with a deck
   of twenty who never goes round; the first way of saying it did next to nothing there.
   After it: the first boss falls while he has cost two health. His blows change, not his health. Scout stays as it is: three of them from the start win 8 of 40 runs, without them 11 of 40. Mixtape is not counted yet.
3. Nothing waits for a later act any more (the owner, 27 December: "if you find a combo enabler early you can build your run around it"). Built and up: what keeps a strong part seldom is how rare it is and what it asks
   ([pairs.md](../../../docs/yard/only-skating/pairs.md), "Where each half lies"). A boss's part that a deck is built round lies on a hard fight's table about once in five runs before the first boss, never in a shop. Somebody new
   tried to break the first act with all of it and found no pair that locks runs often. Three parts help little when they come early ([later.md](../../../docs/yard/only-skating/later.md)).
4. Pieces like Ice Cream (the owner, 28 December: "I do like my "unstated combos" where you kind of have to figure it out"). Four are chosen, each one plain sentence, being built on `skate/cream` in this order: Jammed Scoreboard,
   Hand-Me-Downs, Tow Rope, Magazine Shin Guards. (A fifth, Walk It Off, was left out: Harrow gets that idea.) The count under an offer says only which kind of card the piece's own words name
   (`mechanics/line/names.ts`, a closed list), and nothing on any page, the wiki's included, gives away what one of these four goes with. Then somebody new plays with them and is asked nothing about them.
5. How hard. Counted on 25 December, runs won of 40: on Hard the strongest 8 (of 39), one with a person's habits 7, a first run 5; on Regular a first run 21 (of 39). Regular is kinder than asked for;
   two further steps are reckoned and not built ([later.md](../../../docs/yard/only-skating/later.md), top). Act 1 is never made harder to fill a table.
6. Chicken+ pays for itself every ride, and the Provost's Whistle blows at every line's second ride: "anything that skips enemy turns is really good by default". Once a fight would do for both.
7. The painting of Hung Up, the last of the cards without one.
8. Once, a click on a stop of the map was not taken (the automatic player, 28 December: seed 507, Act 1 on Regular at 1440x900, `--fidget 507`, action 12): the window had been made smaller and as it was again half a second before,
   the click fell on the right stop, and the run stood still. Played again, the same run went through. If a player writes it down too, look at what `press` in `packages/shell/src/app/store.ts` refuses while a page is laid out anew.

## Tried, and it did not work

- **More health for everybody.** Power doubles from act to act in a deck that works, so it is nothing to a strong deck and the end of a middling one. Rooms and rules came before numbers
  ([level.md](../../../docs/yard/only-skating/level.md)).
- **More rooms that ask one question each**, to make Hard harder: a question costs the strongest health and hardly any runs.
- **A heavier rule for a trick done again**, by the card's name, or worth nothing after the second time: level.md, "Tried and not kept".
- **Whoever steps in takes what is left in the hand:** people waited a turn for it, and nothing here may get better by staying in a won fight ([staying.md](../../../docs/yard/only-skating/staying.md)).
- **The multiplier told in words.** A stranger reads it only where it stands on the line itself, before and after.

## How it is played and counted by program

From `yard/`, after `pnpm install`:

| What | Command |
|---|---|
| Can it be played through at all | `node harness/bin/yard.ts playable --game only-skating --out FILE` |
| Its page | `pnpm client:build --game only-skating`, then `packages/shell/dist/only-skating` |
| Its tests | the page: `node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts`; the rules: `... run --project game --project game-isolated --tags-filter '!sweep' games/only-skating/test`. What each is for: [tests.md](../../../docs/yard/only-skating/tests.md) |
| Whole runs, a newcomer who knows such games | `node packages/sim/bin/play-build.ts --game only-skating --tree --player genre --from 0 --runs 20 --out FILE.jsonl` (Hard; with `--regular` Regular) |
| Whole runs, a person's habits, the strongest | the same with `--player habits`, `--player strongest` |
| What each card saves | `pnpm yard count learn`, `decks`, `cards` with `--game only-skating` ([BALANCE.md](../../../docs/yard/BALANCE.md), page two) |
| Played by hand by somebody new | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Read by somebody new | [`tools/lead/cold.md`](../../tools/lead/cold.md) |

On a machine without a graphics card add `?sharp=0.4` to the page's address: the painted stage is drawn coarser, everything one reads stays as it is, and a picture of the page takes one second instead of four.

## What surprised us

- **Somebody who had never seen the game won their first run by hand** (Regular, a desk at 1500x811, 28 December; about five hours, 16 cards at the end, 17 of 70 health). Each of their great turns had been paid for an act earlier. What did much of the
  work: Ledge Hog+ after a full bar, Say Your Prayers+ as the first trick, Run It Back with Cannonball, Razor Tail in a thin deck. They never touched the radio, HARD, or the arrow beside UNDO.
- **By the tenth run nearly everything has been seen** (111 runs in six series, each dealt by the profile the last one left): of about 15 fights one or two are new, of some 55 cards on offer two or three; bosses, blessings,
  foes and parts are as good as all met after nine runs. No stop is an event with a story and a choice. In more than half of all runs one meets Brother Many, the Huntsman, Old No. That is where the next large thing lies.
- **A lost run tells late:** on Regular 22 of 34 lost runs came to their last fight with half their health or more.
- **A big number ends a fight before its rule is asked.** Strong decks clear a room a turn. What helped was a price before the landing (a kind of trick, a place in the room), seen on the map, and not a rule that waits for turn 3.
- **One good landing decides more than ten good picks:** cards chosen well earned the test players little over cards at random until the first offer showed what a deck can be about.
- **Whoever plays by program lands too late** when the line is already enough and landing costs health, so some fights are counted longer than they are.
- **The player of `pnpm yard count` does not get to know this game:** after 4,800 fights it wins no more than before. A line is one long thought, and it thinks one turn. Use the players above.
- **Two minutes of every build are the wiki's file** (`packages/wiki/bin/entries.ts`, 105 s of work, measured 28 December): 69 of them reckon the odds of a run exactly (`packages/wiki/src/plan/odds.ts`, `Ways.add` and
  what calls it), 35 play the foes' turns. Whoever makes the first quicker helps every game's build. A build that cannot make the file goes out without it and says so in one line only: read that line.
- A sum on the page is true only when it comes from the card played on a copy of the fight. Every sum typed beside its rule was found wrong sooner or later.
