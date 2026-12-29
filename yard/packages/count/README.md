# Counting a game by playing it

`pnpm yard count learn|decks|cards|levers|draws|tricks`: which question each answers and how to read it is in
[`docs/yard/BALANCE.md`](../../../docs/yard/BALANCE.md), page two. This page is about the code.

**One source of the rules.** There is no second engine. A fight is played by the very functions the game's own `step` calls, on a state that is
changed in place: no copy for each act, no list of all that is legal, no log, no words. `test/same.test.ts` plays fights of five games both
ways and compares the whole state after every act.

**One player for every game, and nobody writes it a price list.** It begins as a newcomer that sees health and nothing else. Each round it plays runs, meets
sixty of their fights again thirty times each with other cards in the deck, and learns two things from every one of them:

- *what a position is worth* (`worth.ts`): the health still to be lost, as a sum over every number that stands (health, block, each status, all that a module
  keeps, read off the state by `stands.ts` without knowing what it means), each number for itself and by how much health the foes have left. Found from turn to turn
  (least-squares temporal differences); kept only where it plays better, act by act (`loop.ts`).
- *what each card saves* (`tried.ts`): up to four cards more, up to two starters fewer and perhaps an artifact more, by a roll, and by regression which of them helped. In
  shares of what a fight of that act and kind costs, with an interval; how far the cards of a game differ at all is found first, from fights on boards the fit has not seen, or every
  table would be full of strong cards that are none. A fight is lent 150 health, so that it is played on past the loss.

| File | What it is |
|---|---|
| `bout.ts` | what a player needs of a fight, twelve small functions; for any game on core |
| `door.ts` | the same for a game with rules of its own, through its fight door (`packages/run`), and its runs |
| `fighter.ts` | the player in a fight: a turn thought through on a guess at what is hidden (never the true order of the draw pile). `QUICK`, and `CAREFUL`, which plays its best lines on into the next turn |
| `planner.ts` | the player between fights: a card is worth what it saves in the fights still to come, those of later acts by its `patience` |
| `tastes.ts` | other ways to come by a deck: none, any card, the rarest |
| `boards.ts` | runs, and the states their fights began in |
| `plays.ts` | many runs and many fights at once |
| `loop.ts`, `known.ts` | getting to know a game, and keeping what is known (`out/`, not in git) |
| `draws.ts` | a million draws, with no game at all |
| `many.ts`, `work.ts`, `worker.ts` | threads, at the lowest priority, five at most |

**Tricks are asked of another player.** `count tricks` looks for the few cards and things that make a turn many times what an ordinary deck's is, plays runs that go for them and nothing else, and says beside them what gives
something for no price. The player that teaches itself a game sees no such turn, so here the sim's turn search fights, by each game's own sense of a position.

| File | What it is |
|---|---|
| `turns.ts` | that player, three ways hard (`thin`, `plain`, `full`) and the sim's strongest (`strong`); a deck before foes that hardly fall (`post`); whole runs told turn by turn (`trail`) |
| `tricks.ts` | the search: bags of ten finds, some by a roll, most by what the cards' own words say goes together; what stands out is taken apart until only what makes it is left; then what else fills each place |
| `goes.ts` | whoever goes for one trick and nothing else |
| `reads.ts` | how large the great turns are and how early; how many runs have a trick together by the end of each act, and how often it goes off then |
| `takes.ts` | automatic takes: what a card gives back over what it costs, what it saves in three places |
| `trick-work.ts` | what a thread does of it |

**`pnpm yard pools` asks no fighter at all.** It walks whole runs for what they lay out: how often a given card is shown, and all else that `docs/yard/balance/pools.md` says of each game.

| File | What it is |
|---|---|
| `pools.ts` | the record of a run (offers, what was met, the deck) and its one reading |
| `walks.ts` | how a run is walked: on core, behind a fight door, or by a game's own `players/pools.ts` |
| `spire.ts` | Slay the Spire dealt into the same record, and what of it was counted on real runs |

- **A run is dear, a try is cheap.** Forty runs tell differences of about 20 in 100. So ask first whether a trick comes together at all (`on`: runs carried past every loss), then what it does in a fight, and only then what it wins.
- **What goes with winning need not make it.** On 27 December four things looked decisive, for they lay in most won decks. Given to runs from the start none of them won more: they come to runs that live (`--thing`). What everybody takes is asked the other way round, by a player who never does (`--never`).
- **Say whose number it is.** `--look strongest` is the player of `packages/sim/players/strongest.json`, whole. Harrow's plain player wins none of 40, the strongest 13 of 24; Santa Claude's plain one opens its presents too soon and wins none of 32, the strongest 17. A run of Pelagic's takes it a quarter of an hour.
- **It looks before it ends a turn.** A search of so many positions sees seven or eight cards deep; whoever follows its plan to the end stops there with cards still in hand. The sim's own player does that to this day.
- **A trick is worth what a person makes of it.** Moult's three pieces end a boss on turn one and win no run for a program, for it moults in every fight. Play the one you report by hand.

**What a game can do for it.** Keep its fight's state plain and small: every line thought of is a copy of it. Keep words, pictures and logs out of the rules.
Name its numbers: a count that is hidden in a sentence cannot be learnt. A module of core may copy its own state by name (`Mechanic.copy`).

**What it does badly.** It plans a turn, or two; a deck that lives by what happens three turns later is undervalued. It does not choose its way over the map
or when to rest (core's quick player does). It weighs a card by itself and not beside the deck it has: told by the words of the deck, worths came out no truer (12-24, three games, 5,000 to
9,000 fights each), though a card can be worth 21 in any deck and 8 beside its own kind (`--beside`). It is weaker than a player made by hand for one game: Moult's own wins a third of its
runs on Hard, this one next to none. And in Last Train, where a turn ends by laying cards out, it has not learnt to play.
