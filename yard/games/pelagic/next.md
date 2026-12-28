# For whoever leads Pelagic next

What is true of the game stands in [own.md](own.md) (the owner's words, and what this game does its own way) and in the bible (`bible/story.ts`); what players ran into in
[hands.md](hands.md); ideas nobody has missed yet in [later.md](later.md). This page is where the work stands.

## Where it stands (28 December, 02:20 UTC)

It is on the public site and plays from the title to the last page: Regular, Hard, a tutorial, a wiki; three acts of eleven stops, four bosses that may sit at the foot of Act 1
and four of Act 2, Carmine at the end of every run.

- **New players, first round:** ann (knows deckbuilders, Regular, desk) and cleo (phone) have come to the last fights of Act 3; a third read the wiki first and plays Hard.
  What they met is mended while they play. No second round of strangers has been held yet.
- **The one large thing: FROM THE WHALE.** Every run's third stop is what fell out of the dead whale: three things of twelve, each of which changes a rule of the sea for the whole
  run, and she takes one or none (`content/map.ts`, `FROM_THE_WHALE`). Six of the twelve are new. Nothing says what any of them goes with, and nothing should: the owner likes the
  combinations one has to find ("don't rely on the feature" that names them). Without the stop the first keepsake came at stop 5 or 6 in counted runs, when the deck was chosen already.
  To take the stop out again: the line `through` in `content/map.ts`. The six things are rare finds everywhere else too and stay.
- **What may be found:** nothing is kept for a later act because it is strong. What a strong find costs is how rare it is, that there is one of it, and what it asks once one has it.

## Open, in this order

1. What stands uncrossed in [hands.md](hands.md), what is WRONG first.
2. A second round of three new players, some of them from a kept moment in Act 3: the last fight on Hard has been seen by few hands. Two rounds that find nothing wrong and nothing they
   can't tell: then the game is done for now.
3. **The balance: no number is moved until the page with the owner's measure for it is there.** What was counted before the whale's stop is below. Count again with it, 40 runs of the genre
   player and 40 of the strongest on Hard, before anything is concluded: a keepsake at the third stop makes every run stronger.
4. Do players find the unstated combinations by themselves? Nobody new has held one of the six yet.

## Counted (28 December, 63 whole runs on `a31fca0b`, before the whale's stop)

| Player | Hard | Regular |
|---|---|---|
| `genre`, a first run by somebody who knows such games | 2 of 20 won | 11 of 20 |
| `strongest` | 10 of 19 | 3 of 4 |

- The lead `players` counted the same night on `32de3eeb`, Hard, forty first runs by somebody who knows such games and not this one: 9 won, and 9 of the same forty on the build before the five strong
  keepsakes came to Act 1 (`be7c50d6`). So those five make a first run no easier, and nothing is taken back. None ends in Act 1, 11 in Act 2, 20 in Act 3; Carmine ends 9 of the 18 that reach him. Every number:
  [`playtests/readings/pelagic.md`](../../playtests/readings/pelagic.md). **Whoever goes on with the balance begins with Carmine.**
- The aims the owner's agent wrote down: Regular 25 to 45 of 100; on Hard 10 to 20 for one who goes by habit and 20 to 30 for the strongest. So Hard is right for the first and open for the second.
- Over before they ask anything: the ordinary fights of Act 1 on Regular, 101 of 114 without a scratch. On Hard half of them.
- On 25 December (`b946005ba7`) the strongest won 14 of 40 on Hard and one who goes by habit 5 of 40. Since then only the Rattails were made harder.
- Losses lie at the end of Act 2 and in Act 3; on Regular Carmine takes seven of nine. Nobody falls in Act 1, and the owner says that is right for one who knows the genre.
- Two runs share 17 percent of the cards they took. In most wins: Immortal Jelly 12 of 15, Cracked Jar 9 of 11, Hot Light 9 of 11, Manganese Heart 6 of 6. In few: The Bloom, Long Whisker, Vent Skate, Sperm Whale.
- **One trick wins by itself:** Greenland Shark (it grows for good with every fight won), made better, and Moray, who makes the biggest bite at once. cleo's whole run is that. It is what the owner likes
  about the genre, so it gets no cap; if it is too much, another foe asks another question.

## Tried, and it did not work

- **A boss of Act 1 a little softer.** Bull Sea Lion with each strike one lower from turn 4 on ended as many first runs as before (10 of 18, and 17 of 27). It was taken back.
- **More food and harder strikes at once for the Rattails:** 33 health a fight and a run lost, where more food alone gave 20. Two levers on one hunt are one too many.
- **The strikes of Act 1 for a beginner.** What cost beginners their health on Hard was turn 9 and later, not the strikes: the frenzy came at turn 8 and comes at turn 10 now.
- **Counting on the seeds one has tuned on.** Nine won of 24 was the fifth try on the same seeds; fresh ones gave 2 of 16. Every count since is on fresh seeds (`--seeds confirm`).
- **A beginner made of `--bot greedy`** leaves sources in its hand that it could lay. It loses more than any newcomer does: its number is an upper bound.
- **Judging a keepsake by a bot's price.** For a thing that changes a rule it is noise. The strongest player's trial fights say more, and with one deck they say little too.
- Not tried, and not to be: a cap on a pair that breaks the game. Chum practised with the Kettle burned 66 food for 198 and lost 33 health on the way: two pieces and a price, so it stays.

## How it is played, counted and looked at

All from `yard/`. Three heavy things at once are enough for one machine; whole suites once a batch.

| | |
|---|---|
| Everything a batch goes through before it lands | `games/pelagic/tools/batch.sh`, about five minutes. A walk with faults on a busy machine: run it again before you believe it |
| Runs begun in an older build go on in this one (after a change of rules, cards or core) | `games/pelagic/tools/older.sh DIR OLDTREE`. "undo shorter" is right where a rule changed on the way; "THROWS" and "not opened" never are |
| The page at one kept moment, pressed and photographed | `node --experimental-strip-types games/pelagic/tools/look.ts URL SAVE 844x390f OUT.jpg "tap X,Y" "drag X,Y X,Y" ...` |
| How a boss falls, picture by picture, and the page after it | `... games/pelagic/tools/ends.ts URL boss-2,boss-2b 1500x811 OUTDIR`; the whole story's breaks: `pnpm yard film seams pelagic` |
| A boss at once | the address `?trial&start=carmine` (`?trial` alone lists them); any other fight in a test by `test/helpers/water.ts` |
| New players, press by press | [`tools/hands/README.md`](../../tools/hands/README.md) |
| Whole runs | `node packages/sim/bin/play-build.ts --game pelagic --acts --seeds confirm --player genre\|strongest [--regular] --runs 20 --workers 2 --out ROWS.jsonl`, then `python3 games/pelagic/tools/counted.py ROWS.jsonl`. A run of the strongest takes 10 to 25 minutes |
| The game in words, for a player without a page | `players/`, and docs/yard/players/README.md |

## What surprised me

- **The preview is the fight, played ahead** (`mechanics/fall/ahead.ts`). Nothing on the page may reckon for itself; every fault of this kind so far was a second reckoning somewhere.
- **A boss is drawn under a key that is not its animal's name** (`foe_glim`). Whoever compares names asks `animal(art)` in `client/board/stand.ts`. It cost me an hour.
- **UNDO in a run from an older build is that run played again by the new rules.** One step the new rules refuse, or a map they deal otherwise, and what lies before it is gone. The run itself goes on; `older.sh` counts both.
- **On a phone the finger hides what it holds.** The held card stands above the finger, and the card's own middle decides where it falls, not the finger's place.
- **Three tests of the page met their cases by the luck of their seeds.** Six new keepsakes dealt other fights and they went red. A case a test needs is set up by name.
- Without a graphics card the page draws slowly, and two presses in one second are read as one slow one: many of the "it did not take my tap" were ours.
