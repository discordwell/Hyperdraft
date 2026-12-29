# The table: one way into every card game

A match is its **setup** (game, two decks, your seat, level, seed) and the **list of moves** taken. Everything else is worked out from those: the board, undo, preview, the opponent's turn, reload, "continue", a replay, a crash report. Nothing waits on a promise, a socket or a clock.

| Piece | Where | Owns |
|---|---|---|
| Rules | `src/engine/…` | what is legal and what happens |
| Port and bots | `src/ai/<game>/` | `decision`, `legal`, `apply`, `redeal`, `outcome`; `BOTS["regular"]`, `BOTS["hard"]` |
| **Seat at the table** | `src/table/games/<game>.py` | `GAME`, a `TableGame`: its decks, the even first match, the deal, and `board(game, seat)` |
| Match | `src/table/match.py` | steps, act, preview, undo, faults, replay. No game is named in it |
| Disk | `src/table/store.py`, `keep.py` | a match's setup, moves and position in one file, the steps shown in another beside it |
| The turn that cost a match | `src/table/dearest.py`, run by `src/server/dearest.py` | after a lost match: which turn, and the better way to play it |
| HTTP | `src/server/routes/table.py` | `/api/table`: open, look, move, preview, undo, concede. One answer shape, `Page` |
| Client | `frontend/src/table/useTable.ts` | the steps held, which one is shown, the pace |
| Frame and kit | `frontend/src/table/` | everything around and under a board that every game shares |
| **A game's board** | `frontend/src/table/games/<game>/` | how this game looks and is touched |

The old session code (`src/server/session.py`, `modes/`, `routes/match.py`) still runs matches played by Claude agents and the watch page. Leave it; build nothing on it.

## Rules

1. **One function moves the game: `port.apply`.** Preview runs it on a copy, the bot runs it, the server runs it. A number on the screen that is not from `board()` or a preview is a bug.
2. **`board()` holds what the seat may see and nothing else.** A hidden card has no name, id-derived picture or type in it; give its count. From the blow that ends the match on it is `at_end()` that is drawn: a game with hidden cards on the table turns them over there.
3. **`chance`** on a move means it turns something up. It cannot be taken back (`TableGame.no_undo` says what was shown), and its preview is made in three deals (`TableGame.looks`; more where a coin decides, or three alike read as sure) of what the person cannot see: what they agree on is shown, the rest reads `{"unsure": true}`. Draw that as "?". Better than drawing deals is to list every one that matters (`TableGame.worlds`; Cats does): then nothing uncertain ever reads as sure. A game whose cards are too many to mark says so afterwards instead (`TableGame.shows`). Where the other side might answer, the preview is of no answer and `sure` is false (`TableGame.foresee`).
4. **A move is one decision.** Attackers and blockers are placed one at a time and confirmed (`TableGame.hand` is the person's port when it differs from the bots'), so each can be previewed and taken back.
5. **The table never chooses for the person.** `forced()` may only make a move when there is nothing else to do.
6. **A card that says "a", "one" or "choose" is a choice** in the moves: a target, a mode, or a decision of its own.
7. **Everything random comes from the game's generator** (`_get_rng(state)`), and every id from `new_id()`. `tests/table/test_what_a_match_promises.py` replays every game to catch a stray.
8. **A card whose code trips is told, and the game goes on.** That effect is skipped and the table adds a step of kind `fault` that names the card (`src/engine/faults.py`). A core of its own hands each card to `faults.spare(card, name, aura=0, …)` where the card is made: every function on it then answers "nothing" when it trips, and what "nothing" is stands there. The shared engine calls a card with `faults.effect(state, card_id, "attack", fn, …)`. An exception that is meant (a question for the player) is a `faults.NoFault`. A move counts only when what comes after it could be listed and drawn too; otherwise it is taken back and not offered again there. In a test (`HYPERDRAFT_STRICT=1`, set by `tests/conftest.py`) and in the yardstick any of these is a failure.
9. **One step, one thing.** A move that sets several things going (a spell that resolves, blocks and then damage) hands them out through `TableGame.during`, each with the board as it stood: the client shows them one after another without knowing the game.
10. **A position is never changed, only replaced.** A move is made in a copy, which becomes `Match.now` when all of it is worked out. Whoever is looking (a page, a bot, an AI thinking for ten seconds) keeps a whole position whatever arrives meanwhile. So a bot or a board must not write into the game it is given.
11. **Every move made can be found again.** A bot's move is on its port's list, or the port knows it by `named(game, id)` (one of too many attacks, a set of cards picked in another order). Anything else is not made.
12. **A bot is on the clock.** Its `clock` is None where nobody waits (a measured match) and is set by the table (`src/table/patience.py`): it stops thinking about a move when its level's seconds are up by that clock. The clock runs faster the longer the person has waited, so a turn of many moves stays short.

13. **A deploy ends no match.** Beside its moves a match keeps its position (`src/table/keep.py`: JSON, read only into classes of our own). Under the same rules the moves are made again and undo is there; under others the position is stood up with today's cards, and what came before cannot be taken back. A game says in `printed()` where its card definitions lie (a position points at them by name and never holds them), in `passing` which fields are worked out anew, and in `stood(game)` what has to be counted again. A field a class has gained begins as its default, as its constructor makes it, or as in a match dealt today. A card that has left the code ends every match it is in, with one button that deals the same decks again: take it out of the deck and keep its definition. The position of a match goes a day after it is over and a week after its last move, and no new one is written while there is no room for it (`store.room`); the setup and the moves stay, and open the match as long as they lead to the same place. A class of a compiled core needs a `copy()`, or a constructor that takes what its fields hold.

## The board

`board(game, seat)` returns JSON:

```
{ "turn": 4,
  "you": { "life": 21, "hand": ["c0000012", …], "minions": […], … },
  "foe": { "life": 17, "hand_size": 4, … },
  "cards": { "c0000012": { "name": "Fireball", "cost": 4, "text": "…", "art": "…" }, … },
  … whatever else this game shows }
```

`beats(before, after, action, seat)` lists what happened inside a move that has several parts (a fight, a round's end), in order, as `seat` may know it. How they are shown is in `docs/cards/FRAME.md`, "Beats".

Zones are lists of ids; `cards` holds each visible card once, with its numbers as they are now. The client finds what a move changed by comparing two boards by id, so give a card the same id for as long as it is the same card.

## The turn that cost a lost match

"Turn 4 cost you the most", on the last page after a lost match; pressed, that turn is played again on the table, and then the better one. No model is asked. The search names the lines, a quick look picks the turns that seem dear, and **whole matches say which of them was**: both ways are played to the end by Regular. The quick player's own judge cannot say it. Held against a longer look of itself it was right 99 times of 100, and against whole matches 65 to 78.

- **A game has it deck by deck**, `TableGame.dearest`: a `Bounds` for each deck somebody has counted for. A deck that is not in it is never told of a turn. Nine Fires has it; what came out stands in [hearthstone.md](hearthstone.md).
- **The next game:** `python scripts/table/dearest.py GAME --matches 300 --out FILE`, with the rules compiled. Its table says how often a turn is named and how often it was the right one, against whole matches the measure has not seen; `--rows FILE` reads the same matches by other bounds. Nine in ten, or the game stays silent: a wrong finger teaches the wrong thing. It needs a `try_line`, `lines` and a Regular that plays a match in some hundredths of a second.
- **Nothing of it is told while a match runs**, to nobody: the address answers 403, and a visiting AI's `look` says nothing of it.
- **What was hidden has no part in it.** Lines are looked for, tried out and played on in deals of what that side could not see. Only the playing on the table is made in the match as it really lay; where something hidden would stand in the way of the better line there, the turn is not named.
- **What is shown as better has to be seen to be better.** A game says so in `TableGame.seen_better(own, better)`, given the two boards with which the turn may have ended; where it says no, nothing is named. Cats asks for a better score or a better couch, Nine Fires and Yu-Gi-Oh! for more life, more on the table or more cards in hand, each against theirs; by default any difference counts, and three games of three had to say more than that.
- **It costs nobody a wait.** One match at a time in a process of its own at the lowest priority, begun when the page asks after the match is over, dropped five seconds after nobody asks any more, and kept beside the match (`<id>.dearest`), so that it is done once. A match whose moves lead elsewhere under today's rules has no line.

## Putting a game on the table

`src/table/games/hearthstone.py` is the pattern (80 lines). `deal_from(registry, setup)` deals through the game's ladder registry. Then `pytest tests/table -k <game>` checks preview, undo, replay and steps against it with nothing more to write.

The road (one deck through six others) is a small thing more: `ROAD.md`.
