# The road: one deck through six others

A person picks a deck and beats six others with it. Before each match they choose between two decks. Out of each beaten deck they take a few
cards, each for one of their own. With the second lost match the road is over. The decks they meet have taken cards too, as many as the
person could have. `src/table/road.py` holds the rules, `src/server/routes/road.py` the addresses, `frontend/src/table/road/` the pages.
No rule of a game changes. The draft has a run of its own.

## Giving your game a road

1. **Lists.** `build_match` in your registry takes `lists=None`: two tuples of card ids, seat 0 first, dealt in place of the two decks'
   own cards. What belongs to the deck and is not one of its cards (hero, flagship, core, head of the house, boss, extra deck) stays the
   deck's. `deal_from` hands the lists over. Example: `src/ai/hearthstone/registry.py`.
2. **The `Way`**, on your `TableGame` as `way` (example: `Fires` in `src/table/games/hearthstone.py`):
   - `takes`: how many cards one taking is. About a tenth of the deck.
   - `list_of(deck)`: the deck's cards by id. An id is what your catalog finds the card by, and it stays: a road is saved with it.
   - `most(card)`: how many of it one deck may hold, at least as many as any of your decks holds. 0 for a token, and for a card that is gone.
   - `face(card)`: the card as printed, in the shape of `board()["cards"]`, without a match.
3. **What a card is worth.** The decks one meets take by it, and "Worth taking" shows it. Two commands, on a worker:

       python scripts/table/road_learn.py play GAME out/GAME --seconds 280 --procs 3     # again until there are 20,000 matches
       python scripts/table/road_learn.py fit GAME out/GAME.*                            # writes src/ai/GAME/road.json

   `fit` prints the usual error of a number. It should be a fifth of the best card's or less; more matches make it smaller. Without the
   file the road can be walked, but nobody takes anything. Run both again when cards or decks have changed.

If a deck can sit in one seat only (`seat_for`), there is nothing more to do: the person meets the other side, and each deck they meet carries
one of the person's own side that it has robbed. That one lies open.

## The page

There is nothing to write as a rule: once `way` is set, the door has its button and every page of the road stands. Look at these, since your game's
own styles reach them:

- The door has one button more, and "Continue the road". Regular, Hard, Road and Tutorial stand whole at every size.
- Decks without a painting (`art`): give your module `RoadDeck`, which draws one small in a circle and large behind the words.
- `Face` is drawn with no match around it (`useHere()` gives null), in the sizes `hand` and smaller, down to 34 px wide.
- Pointing at a card or holding it shows its words, without a match.

## Checking it

- `python -m pytest tests/table/test_road.py` walks a whole road in every game that has a `way`.
- Walk one in a browser at 1728x934, 1500x811, 390x844 and 844x390: the door, whom to meet, taking by presses and by pulling, the end.
- `python scripts/table/road_count.py walk GAME out.jsonl`, then `tell out.jsonl`: how far a simple taker gets, and whether a card wins by
  itself. The count advises; it blocks nothing.

## How hard Nine Fires' road is

The owner, 28 December 2026: Regular should be won about one time in three by a person who knows such games. If a new player loses twice
before the third deck, the first two one meets become weaker, and not the player's cards stronger.

**Live are the first two decks as they were: a plain one, then one that has taken once.** The weaker ones wait, because the first new player on
the road beat both its first decks on Regular (28 December 2026). To switch them on, merge `cards/road-weaker` into `cards/main`: it changes
`TAKINGS` in `src/table/road.py`, adds the line "Weaker without these" where one chooses whom to meet, and marks the table below anew. Decks
that a begun road has already offered stay as they are.

Counted on 28 December 2026. Of 100 roads, with the margin of 95 %. "Two beaten once" means: each of the first two decks has lost three of its
best cards to another deck and holds that one's worst instead.

| Who walks, and against whom | The first two decks | Roads | Decks beaten | To the end | Lost twice before the third deck | |
|---|---|---|---|---|---|---|
| Regular against Regular | plain, then one that has taken once | 540 | 2.1 | 10 ±2.5 | 52 ±4 | **live** |
| | both plain | 540 | 2.3 | 12 ±3 | 44 ±4 | not landed |
| | both beaten once | 540 | 3.2 | 16 ±3 | 10 ±2.5 | ready on `cards/road-weaker` |
| | beaten twice, then once | 540 | 3.3 | 13 ±3 | 5 ±2 | not landed |
| | beaten three times, then twice | 540 | 3.2 | 13 ±3 | 2 ±1 | not landed |
| Hard against Hard | plain, then one that has taken once | 237 | 2.0 | 8 ±3.5 | 50 ±6 | **live** |
| Hard against Regular | plain, then one that has taken once | 180 | 5.0 | 66 ±7 | 8 ±4 | **live** |
| | both beaten once | 180 | 5.2 | 67 ±7 | 0 of 180 roads | ready on `cards/road-weaker` |

The one who walks is the computer. So these rows compare roads with each other. They do not say how often a person wins. One road in three
needs about 70 of 100 matches won (reckoned). Regular wins 50 of 100 against Regular, and Hard wins 84 of 100 against Regular.

**The first new player on it** (28 December 2026, the Warrior, on Regular) beat the Warlock in 9 turns and the Mage in 11 with 4 life left; the match against the Paladin was open
in turn 8 when the round ended. They would go on the next day: for the open match, for the cards taken, which did what they were taken for, and because each deck asked for
something else. Against it they named two things: one's own deck changes slowly by three cards a match, and with 9 and 11 turns each a road is one or two matches a day.

## The other games

**They wait for the owner's word (28 December 2026).** Nothing of a road in another game lands before it. What SCP and Clankers have of theirs
stays on `cards/road-scp` and `cards/road-clankers`.

As of 28 December 2026. "Takes" is a proposal and not tried out. "Learning" is the time 20,000 matches of Regular against Regular take with
three processes.

| Game | Single cards? | Takes | What is to be done, what stands in the way | Learning |
|---|---|---|---|---|
| Kindling | yes | 4 of 40 | Its forms are never in the deck, so no line can be torn apart. `new_state` takes card ids already, and `printed` is the face. Up to 4 of a card. | 34 min |
| Clankers | yes | 4 of 40 | Built, and waiting on `cards/road-clankers` (below). Only 3 other decks: each is met twice, with other cards the second time. | 5 min for 9,000, compiled |
| SCP | yes | 3 of 30 | Two sides, which the common piece knows. Tried out with a small `Way`, by program and in a browser. On its door "Regular" is a little too wide for its button on a phone. `--bot quick` learns far faster than Regular. | 103 min |
| Finance | yes | 3 of 30 | `new_floor` takes the cards already, and `_printed` is the face. Its decks have no painting: `RoadDeck`. | 24 min |
| Minecraft | yes | 3 of 30 | `new_world` takes names already. The face lies inside `board()` and has to come out. No paintings: `RoadDeck`. | 12 min |
| Cats | yes | 1 of 14 | The head of the house stays. No cat twice, so `most` is 1. The face lies inside `board()`. No paintings: `RoadDeck`. | 5 min |
| Yu-Gi-Oh! | yes | 4 of 40 | `most` is the most any of its decks holds, which keeps the limits of 2005. Metamorphosis is worth nothing without an extra deck: on a road every deck has that of Goat Control. | 10 min |
| Depths | yes | 3 of 30 | The flagship stays: a `Fleet` with another `list`. Only 3 other decks, as in Clankers. | 115 min |
| Pokémon | no | 1 block | Charizard without Charmander and Fire Energy is a dead card, and the trainer cards are nearly the same in every deck. It needs blocks (below). | 32 min |
| Magic | no | none | Colours and lands. The draft is its road already: a deck of one's own out of others' cards, three rounds long. | not measured |

Once it comes: Kindling, Clankers and SCP first, then Finance, Minecraft, Cats, Yu-Gi-Oh! and Depths.

**Clankers waits for the owner's word** (28 December 2026: the road stays in Nine Fires for now). All of it lies on the branch `cards/road-clankers`; nothing of it is on `cards/main`.
What works: a whole road in a browser at all four sizes, from the door to the last page, its matches ended by a program; four cards a taking, for which the common taking page got room; a deck met again says "Beaten once"; the beaten workshop's parts lie on its floor and yours on your bench; what each card is worth, from 70,000 matches (usual error a third of the best card's: twice the matches did not halve it).
What is missing: a road whose matches somebody plays, `road_count.py`, a line of news for the shelf, and joining it with `cards/main` again.

**SCP** is begun on the branch `cards/road-scp` and is not on the main line: the road stays in Nine Fires until its owner says otherwise (28 December 2026).

- What works: a thieves' road was walked from the door to its end at 1728x934, 1500x811 and 844x390. "They robbed The Night Shift" stands under
  each deck and says whose cards lie open. `road.json` is learned from 15,412 matches of Regular (usual error 0.0135, best card 0.09).
- What is missing: upright (390x844) the cards of the taking page can jump between two sizes without end. `Rows` in `road/Cards.tsx` measures
  how tall a card is at the width it has just set, and that changes with the width. A guards' road was looked at stage by stage and not walked.
  "Continue the road" on the door, taking by pulling and the client's tests are not checked.

**Blocks, for Pokémon.** To the road an id is only a name, so it can stand for a block of cards. A deck of 60 is then ten blocks of six:
Charizard with its whole line, six Fire Energy. One taking is one block for one block, so a deck keeps its size and a line stays whole.
`build_match` unfolds the blocks. The common piece needs one thing more, which is not begun: reading a block shows the cards in it. The
decks have to be cut into blocks by hand, sixty in all.
