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
  itself. Nine Fires on Regular: 1.9 decks beaten on average, 30 of 360 roads to the end. The count advises; it blocks nothing.
