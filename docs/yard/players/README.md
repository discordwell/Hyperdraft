# How a game is tested: programs, players at the interface, the mouse last

The owner, 25 December 2026 (BRIEF 5.174): "we should be sparing with mouse play usage; the balance testing
should be going to agents that see an api-like interface for what the player-visible gamestate is + tools.
Mouse play is for like a final quality pass". He had asked for two separate loops on 5 December already (5.6).

| What you want to know | Who finds it out |
|---|---|
| How often is it won, what does a fight cost, does the deck matter | Programs that play whole runs, by the hundred |
| Is it hard for somebody who thinks, what is dull, which words mislead, is a choice a choice | Language models that play at the **interface**, with the tools. A few runs |
| Does everything stand where it should, can everything be pressed, does it move right | Programs and stills: places opened by their address (`?start=`), `yard playable`, `yard touch`. No run is played for it |
| Does the finished game feel whole | **One run by mouse, once,** on the build that is meant to stay |

A run played by mouse says nothing about how hard a game is. Do not count it, and do not turn a number for it.

## The interface

One command line for each game: `new`, `show`, `act`, `wiki`, `summary`, and the tools below; as text, or as
data with `--json` ([DATA.md](DATA.md)). It gives a player everything the page gives, and nothing else.

- **All that the page shows,** and all it says when one points at a thing: every number foretold, each foe's
  rules and its next moves, what each card would do now, what lies ahead on the map.
- **Nothing hidden:** not the seed, not the order of the pile, not what a foe has yet to choose.
- **From the same view as the page.** A sentence written for the interface alone goes stale. On 25 December
  readers lost all six runs of Moult and Last Train while the text left out rules that the pages tell of the
  last foes. With those told they won five of six.
- **Every act there is, in words,** and what it would do.
- **When a player was misled,** look first whether the page says it. If it does, the interface is mended and
  not the game.

## The tools

- `try`: what one act would do now.
- `look`: how the fight goes on if you do these things, over the hands and moves that may come.
- `weigh`: the answers on a page between fights, each tried in the fights to come.

How they work and what they may know: [SEARCH.md](SEARCH.md). What somebody knows who has played ten games of
this kind: [GENRE.md](GENRE.md).

## The programs that play whole runs

`node packages/sim/bin/play-build.ts --game ID --commit SHA --player P --seeds confirm --runs N --out FILE.jsonl` from `yard/` plays a build
that is live or on a branch, one row a run. `--player genre` plays a first run as somebody does who knows such games
and not this one; `--player strongest` thinks about its turns and tries its cards out in fights.

- **A program that takes the best card of three does not see a deck that needs six.** Look for such decks by program:
  `packages/sim/bin/find-plans.ts` forces lists of cards that belong together on whole runs and keeps the best in
  `packages/sim/players/plans/`. With `--draft plans` the player builds its deck by them.
- What it brought: in Santa Claude the strongest player won 37 of 39 runs on Hard with the best list and 20 of the same
  39 without. In Pelagic and Harrow no list did better than the player's own choice (26 December 2026).
- So a count of the strongest player alone may put a game too low. Before a level is called right, look for lists once.

## Where each game stands (26 December 2026)

| Game | Interface | `look` and `weigh` | `wiki` | `--json` |
|---|---|---|---|---|
| Harrow, Everybody Back In, Delve!, Last Train, Pelagic, Mothlight, Only Skating, Moult | `play:session --game ID` | yes | yes | yes |
| Santa Claude | the same; five first runs were played through it, all won, three of them on Hard | yes | yes | yes |
| HOLD FAST | `hold-session` | yes | not yet | yes |
| Put It Down | `put-it-down-session` | yes | yes | yes |
| PONDEROUS | `broadside-session` | yes | not yet | yes |
| Make Them Work! | `make-them-work-session`, which also opens a saved run and has `try` | not yet | yes | yes |
| The Runt | being made | being made | | |

A new game has its interface before anybody plays it, and before its page is finished.

Whether the interface tells what the page tells is found by a program and not by playing: `node loops/told.ts --game ID
--out FILE` from `yard/` (`yard/loops/README.md`). The other way round, an act that the interface lists and a person never
finds, because on the page it is part of the picture, is found by `node loops/unseen.ts --out DIR ID`.

## Three tools beside the programs

- `yard/tools/hands/`: somebody new plays a page press by press and writes down what was wrong and what they could not tell.
- `yard/tools/story/`: somebody new reads a game's story, first without the words and then with them.
- `yard/tools/readings/`: keeps the numbers of whole runs and writes `hard.md` from them.
