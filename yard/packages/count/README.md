# Counting a game by playing it

`pnpm yard count learn|decks|cards|levers|draws`: which question each answers and how to read it is in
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

**What a game can do for it.** Keep its fight's state plain and small: every line thought of is a copy of it. Keep words, pictures and logs out of the rules.
Name its numbers: a count that is hidden in a sentence cannot be learnt. A module of core may copy its own state by name (`Mechanic.copy`).

**What it does badly.** It plans a turn, or two; a deck that lives by what happens three turns later is undervalued. It does not choose its way over the map
or when to rest (core's quick player does). It weighs a card by itself and not beside the deck it has: told by the words of the deck, worths came out no truer (12-24, three games, 5,000 to
9,000 fights each), though a card can be worth 21 in any deck and 8 beside its own kind (`--beside`). It is weaker than a player made by hand for one game: Moult's own wins a third of its
runs on Hard, this one next to none. And in Last Train, where a turn ends by laying cards out, it has not learnt to play.
