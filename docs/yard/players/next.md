# The test players: where the work stands

For whoever leads the test players next. Read this first, then [README.md](README.md) (who finds out what), then
`yard/playtests/readings/hard.md` (every game's numbers, side by side). Renewed 28 December 2026, 01:40 UTC.

## What the job is

A build goes live, or a lead names one. Within the hour its lead knows how hard it is for somebody who plays such
games well, and what such a player finds in it. A reading advises. It never holds a build back.

- **A page per game,** `yard/playtests/readings/<id>.md`: at most seven plain bullets and a line "How". Its heading
  names the build. A build that moves only words or pictures needs no new count: say in the heading which build it
  plays as. What moved is seen with `git diff --stat OLD NEW -- yard/games/<id>/content` and the shared packages.
- **A letter to the lead of the game:** faults only, the worst first, each with the picture or file that shows it.
- **The aims** stand on top of `hard.md`. Santa Claude has aims of its own there.

## Where it stands

- **Counted on the rules that are live:** Hold Fast (first run 13 of 200 on Hard, 96 of 200 on Regular) and Santa
  Claude (4 of 40, 19 of 40), both 27 December, and Moult (0 of 40, 7 of 40), 28 December. The others were last
  counted between 24 and 26 December, and their rules may have moved since. `hard.md` names the build of every number.
- **No number of the balance moves** until the measure for "you have to earn it" is there: a great turn is to be
  had, but it has to have cost something, and no single trick may win by itself. The measure is made elsewhere and
  comes as a tool, the same for every game.
- **A strong find may be met in Act 1** (BRIEF 5.236). Never advise keeping a card or a thing for a later act or a
  boss's page. Where a pair wins by itself, say how rare its pieces are and what they ask.
- **Two such tricks are known that our players have never had together:** Leave a Gap with a Sledgehammer in Delve!,
  and three common trophies in Everybody Back In. Both stand on their pages. A count of whole runs does not find a
  trick its player does not lay for: somebody has to look for it by hand.
- **Players by hand** (`yard/tools/hands/`) play Hold Fast, Santa Claude and PONDEROUS, three to a game: a desk on
  Regular, a desk on Hard with the wiki, a phone. Santa Claude's two on Regular each won their first run, never under
  49 of 70 health. In both, one card that takes 12 tokens did most in the last fights, once something paid for it.
- **Hold Fast's hands were made anew on 28 December** (what a hand is let go on is what it takes). Seven pulls that had
  gone wrong were done again from the players' own runs: six do now what was meant. One is left: a pull at the bare tip
  of a ship's claw brings a single hand along and not the ship.
- **The stories are read cold:** somebody who knows nothing of the game sees its story pages, first with the words
  taken off and then with them, and writes down what does not fit. Every game but Only Skating and Hold Fast had one
  such reading on 27 December, and Harrow a second one of its mended pages on 28 December.

## What is open, in this order

1. The players by hand to their end; every ten new points the list goes to whoever builds the game.
2. Somebody new for each of the late parts: Act 3 and the last fight on Hard have been seen by few hands.
   A seat can begin from a run that stands there already (`KEPT=... seat.sh`).
3. The measure, once it is there: every game by it, beside the counts of whole runs.
4. The games that moved since their last count, the farthest from the aim first (`hard.md`, second line).
5. A second round of new players, on the mended builds. Two rounds with nothing wrong and nothing unclear: done.

6. `hold-session` (Hold Fast by program at the interface) does not know the Swarmers of the last battle: three of the
   nine tests in `packages/players/test/hold-session.test.ts` are red for it. Nobody plays by it today.

## How a game is counted

From `yard/`, a build that a branch of origin holds:

`node packages/sim/bin/play-build.ts --game ID --commit SHA --player P --seeds confirm --runs N --out FILE.jsonl`

- `--player genre` is the first run of somebody who knows such games and not this one. Regular is `--regular`.
- `--player strongest` without another flag has the settings measured to be best. **With any flag of its own it loses
  all of them:** then name every one, and read the `player` field of the first row before you believe a count.
- Twenty runs can lie 22 of 100 beside the truth, forty 15, ninety-six 10, two hundred 7. Compare two builds only on
  the same starts, with the same player, from the same tree.
- `strongest --ahead 4,4,600` and `--bot p4 --draft trials` are two players. Never lay their numbers side by side.
- Twenty first, a hundred only where the answer changes what is built next.

By program at the interface: `play:session --game ID`; Hold Fast `hold-session`, Put It Down `put-it-down-session`,
PONDEROUS `broadside-session`. By hand: `yard/tools/hands/README.md`.

**Machines are made when they are needed and deleted after.** Ask for a worker only when this one is full, fetch
each result as it is made, and leave nothing there that is nowhere else.

## What was tried and did not work

- **Six browsers on eight cores,** each drawing as it liked: load over 20, and every picture late or blurred. The
  seats now take turns, and a page sleeps between two orders.
- **A player by mouse to judge a number.** One run says nothing about how hard a game is.
- **A reader who also got the last letter** (a workflow hands it to every agent) was no fresh reader. Readers and
  players who must know nothing are started with the Agent tool, with a paper that says only what to write down.
- **A player's own words for what went wrong,** passed on as they were. One "the first pull after a gift is lost,
  whatever the card" was the mouse of our own tool, which pressed while the row of cards was still sliding.
  Look in the seat's `log.jsonl` and `drags.jsonl` first, then do it again yourself.
- **Calling a look a fault from one picture.** A reader saw a grey answer in Harrow that "cannot be chosen", twice: our
  picture tool was pressing it. Look at the page again with the pointer away.
- **`?hooks=1` to try a press again:** such a page writes no run down, so "nothing was played" proves nothing.
- **Forcing cards into the strongest player's deck in every game.** It won far more in Santa Claude (34 of 40 for
  27), and no more in Pelagic and Harrow.
- **Films of a last blow on a machine without a graphics card:** a stop of seconds there is the machine's drawing.

## What surprised me

- A strong program refuses the parts of Hold Fast's chain and loses nothing: 244 of 384 won, and 242 taking them.
  Whoever goes for the chain wins as often as the usual way, not more.
- In most games the strongest program is far over the aim while a first run is near it. Hard for one is not hard for
  the other: a change that brings the one down can end the other in Act 1.
- What costs players by hand their moves is seldom a rule. It is a finger that takes the thing beside the one it
  means, words under something else, and a card that says a number other than the one it deals.
- The same fault is found by two or three players at once when it is real, each in their own words.
- A mend on a branch is not live. Read `yard/games/<id>/release.json` on `main`, and the page's own
  `last-modified`, before you report a fault again or call it mended.
