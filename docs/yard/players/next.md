# The test players: where the work stands

For whoever leads the test players next. Read this first, then [README.md](README.md) (who finds out what), then
`yard/playtests/readings/hard.md` (every game's numbers, side by side). Renewed at the end of the round of 28 December 2026.

## What the job is

A build goes live, or a lead names one. Within the hour its lead knows how hard it is for somebody who plays such
games well, and what such a player finds in it. A reading advises. It never holds a build back.

- **A page per game,** `yard/playtests/readings/<id>.md`: at most seven plain bullets and a line "How". Its heading
  names the build. A build that moves only words or pictures needs no new count: say in the heading which build it
  plays as. What moved is seen with `git diff --stat OLD NEW -- yard/games/<id>/content` and the shared packages.
- **A letter to the lead of the game:** faults only, the worst first, each with the picture or file that shows it.
- **The aims** stand on top of `hard.md`. Santa Claude has aims of its own there.

## Where it stands

- **Every number stands in `hard.md`, with its build.** It is written by `yard/tools/readings/hard.py` out of `hard.json`:
  `rows FILE` says what a count brought, `add` takes it in, `page` writes the page, `stale` says which game's rules have
  moved most since its count. Never write into the page by hand: five games' numbers went back a day that way.
- **Which build each number belongs to** stands in the last column of `hard.md`, and the first line of a game's page says
  what has moved since. Live and not counted on 28 December: Last Train's three new fittings (Old Tarp, Leftovers, Loop
  Line); PONDEROUS with its strong cards from the first stop on, and with The Rake's ship; Only Skating's Tow Rope and
  Magazine Shin Guards; Pelagic's four cards that pay for a strike let through (its bosses a tenth harder on Hard are
  counted by its own lead). Moult's five new shells and Put It Down are counted by their leads.
- **A strong find that may be met from Act 1 on makes Hard no easier for a first run:** counted before and after in
  Pelagic (9 and 9 of 40), Mothlight (7 and 5) and Last Train (3 and 4). So never advise keeping a card or a thing for a
  later act or a boss's page (BRIEF 5.236). Where a pair wins by itself, say how rare its pieces are and what they ask.
- **A strong find that everybody gets does make it easier.** Pelagic's stop at the whale lays three of twelve before every
  run, and first runs on Hard went from 9 to 20 of 40 on the same starts.
- **Hold Fast's Regular,** first runs on starts 1 to 200: 62 won live, 79 where every ship comes down to Hard's blows in
  all three acts, 92 with the rare loot made rarer as well. The rule behind the 79 is on its stage, the rarer loot on a branch.
- **No number of the balance moves** until the measure for "you have to earn it" is there: a great turn is to be had, but
  it has to have cost something, and no single trick may win by itself. The measure is made elsewhere and comes as a tool.
  What it can be tried on, great turns with their cost and tricks that win by themselves:
  [`great-turns.md`](../../../yard/playtests/readings/great-turns.md). A count of whole runs does not find a trick its
  player does not lay for (Delve!'s Leave a Gap was offered in 5 of 16 of the strongest's runs and taken in none): somebody
  has to look for it by hand.
- **Players by hand** (`yard/tools/hands/`) have played Santa Claude and Hold Fast to the end, three to a game: a desk on
  Regular, a desk on Hard with the wiki, a phone. PONDEROUS on a page renewed on the way: the desk came to stop 5 of Act 2,
  the wiki to The Rake at the end of Act 1, and the phone lost to The Carrier. The worst of their points were then tried again by
  somebody who had not played, on the newest page: of 21 three were gone. Do that before a list goes out.
- **The stories are read cold** (`yard/tools/story/`): every game two to four times on 27 and 28 December, each time by
  somebody new, after its lead had mended what the last one found. Hold Fast's once, before it became a comic. The tool was
  tried whole on Only Skating: 69 pictures from the opening to both ends. On a busy machine that takes an hour, and
  `SHARP=0.4` (smaller pictures) makes it quicker.

## What is open, in this order

1. **The owner has not said what Hard shall be.** Until then nothing is advised but what is plainly wrong.
2. PONDEROUS from Act 2 on by hand. A seat can begin from a run that stands there already (`KEPT=... seat.sh`), and one that
   stands at the end of Act 1 lies in each player's `.lead/kept/`.
3. The measure, once it is there: every game by it, beside the counts of whole runs.
4. The games that moved since their last count, the farthest from the aim first (`hard.py stale`). PONDEROUS was last counted
   on 25 December, and Last Train's new fittings never.
5. A second round of new players, on the mended builds. Two rounds with nothing wrong and nothing unclear: done.
6. Hold Fast's new world, the comic, has been played by nobody by hand, and its story read by nobody new. By program it
   plays again (`hold-session`), and whoever plays by reading is told how many of the player's cards interact with an offer.
7. Two things a page draws and the player by reading is not told: Only Skating's own strip for that, and the number on
   one's own cards at Pelagic's practise step.

## How a game is counted

From `yard/`, a build that a branch of origin holds:

`node packages/sim/bin/play-build.ts --game ID --commit SHA --player P --seeds confirm --runs N --out FILE.jsonl`

- `--player genre` is the first run of somebody who knows such games and not this one. Regular is `--regular`.
- `--player strongest` without another flag has the settings measured to be best. **With any flag of its own it loses
  all of them:** then name every one, and read the `player` field of the first row before you believe a count.
- Twenty runs can lie 22 of 100 beside the truth, forty 15, ninety-six 10, two hundred 7. Compare two builds only on
  the same starts, with the same player, from the same tree.
- `strongest --ahead 4,4,600` and `--bot p4 --draft trials` are two players. Never lay their numbers side by side.
- Read the `player` field of both files before you lay two counts side by side. Only Skating's strongest of 25 December was
  made to walk a bolder road (`--route bold`), the one of 28 December chose its own: the two say nothing about the game.
- Twenty first, a hundred only where the answer changes what is built next.

**Hold Fast has a table of its own:** from `yard/games/viviston`, `node players/run.ts --taste genre|looks|known --who TWO
--difficulty hard|regular --seed 1 --runs 100 --workers 8 --json FILE` (a first run, by habit, the strongest). It was
counted all along with the first-run player as it stood in git blob `1799605aaa` (`packages/sim/src/genre.ts`): lay that file
over the tree, or the new number is another player's. The file comes only at the end, so play in pieces of five runs,
eight at a time: forty of the strongest take some ten minutes on eight threads.

**A game's own tests:** the rules by `node_modules/.bin/vitest run games/ID/test`, the page only by
`vitest run --config games/ID/client/vitest.config.ts`. With any other config it finds no file. Read
the line "Tests" and not the exit code behind a pipe, which is the pipe's.

By program at the interface: `play:session --game ID`; Hold Fast `hold-session`, Put It Down `put-it-down-session`,
PONDEROUS `broadside-session`, Make Them Work! `make-them-work-session`. By hand: `yard/tools/hands/README.md`.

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

- **Waiting for a count that may be stuck.** `yard/tools/readings/peek.mjs` says in a second where its run stands. A long fight
  that a program thinks through is slow and not stuck: one of Pelagic's starts took more than half an hour that way.
- **Pausing a count by its first process.** `play-build.ts` starts children that play on. Pause those
  (`pkill -STOP -f yard/builds/`), and let both go on with `-CONT`.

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
