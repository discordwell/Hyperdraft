# The frame: what your game supplies, and what it gets

The frame owns the pages (`/draft/<game>`, `/play/<match>`), the strip, the opponent's turn, the log, the end, the introduction, dragging, tapping, keys, lines, previews, motion and floating numbers. **A game draws its board and marks what is on it.** Everything is in `frontend/src/table/`; import from `../../kit` and `../../module`. The first boards, `games/hearthstone/` and `games/cats/`, use every piece.

## Your module

`frontend/src/table/games/<id>/index.tsx`, found by its folder name: there is no list to add it to. It loads when its page opens. It is served as soon as `src/table/games/<id>.py` exists too.

```tsx
export default defineGame<MyBoard>({          // MyBoard extends Board: the JSON of your board()
  id: 'depths', name: 'Depths', line: 'Hunt what you cannot see.',
  theme: { '--t-ground': '#0d3b4a', '--t-ink': '#eaf6f2', '--t-accent': '#f2c14e' },   // table.css lists them
  Board, Face,                                // Face draws one card: { id, card, size: 'tiny'|'hand'|'unit'|'large' }
  intro: [{ title, text, picture }, { title, text, picture }],
  // all of these have a default:
  Picture, DeckFace, DoorTop,                 // the door: its picture, a deck's face card, something above the decks
  terms: { Taunt: 'Must be attacked first.' }, about: (card) => ({ text, line, flavour, terms }), wiki: true,   // hover
  tell: (step, before) => 'plays Fireball',   // a step in the log, after the name of who did it
  cause: (over, last) => 'Your hero fell', turnName: (board) => 'Round 3 of 9', banner: () => null,
  endMove, endWord, modeName, dies,           // which move ends the turn; its word; what a mode is called; what counts as dead
});
```

**On the shelf** (`/` and `/draft`) a game is a box: its name and one sentence in `frontend/src/shelf/cards.ts`, and a picture of its board, `node scripts/shelf/shoot.mjs <id>` against your server. Take it again when your board changes; say in `scripts/shelf/games.mjs` which deal and turn show it best.

## The kit

`Board` gets `{ board, table }`. `usePlay()` gives the rest anywhere inside it.

| Piece | Use |
|---|---|
| `<Thing id={id} className="unit">` | Anything with an id a move can start from or be aimed at: a card, a unit, a hero, a power button. It becomes draggable, tappable, focusable, lit, readable on hover, and shows a skull or "?" in a preview. |
| `<Place name="pile_nap">` | Somewhere a move's `placement` can be. Also clickable by itself when the move has no source. |
| `<Row prefix="">` | Units side by side whose gaps are the placements "0", "1", ... The nearest gap is meant. |
| `play.zone('you.minions')` | The ids to draw there, **with ghosts** of what the previewed move would bring: `.map(m => <Thing key={m.id} id={m.id} ghost={m.ghost}>)`. Take the card with `play.card(id)`: it can be undefined ("?"). |
| `<Stat of={`${id}.health`} />`, `<Stat of="you.life" />` | A number of the board by its path. It shows what it would become, and floats the difference when it changes. `floats={false}` for mana and counts, `good="down"` for costs, `quiet` to hide 0. |
| `<Hand />` | `you.hand` in a fan that fits. Give it a width; `--t-card-w` sizes the cards. |
| `<Controls />` | Undo and End turn. **Stand it by your hand.** Without it the frame puts one in the corner. |
| `<MoveButton move={m}>` | A move that is neither: "Pass", "Draw a card". Resting on it previews it. |
| `<Pile of="you.graveyard" label="Your graveyard" />` | Count and top card, opened by a tap. With a number (`you.library`) it only counts. |
| `<CardFace name art cost left right />`, `<Painting art width />` | A plain face (painting full, `--t-frame` colours it) and a picture: `art` is a path under `/api/pic/`, such as `card/depths/submarine_fleet/x.png`. |
| `<Choice moves>`, `<Sheet>` | Pick one of these moves, as cards or words; a panel. |

## Moves become touch by their fields

- `source` is what is picked up; then `placement`, then each of `targets` in order, is asked for one at a time; then `modes` or `x`, if several moves are left, in a Choice.
- A move with a source and nothing else is played by dropping the card anywhere on the board.
- A move with no source and a place or target lights that place or thing directly.
- A disabled move's `why_not` is what the person reads when they touch the thing.
- **A move nothing on your board leads to is offered in a panel by the frame**, so nobody is ever stuck. If you see that panel and did not mean it, a `Thing`, `Place` or `MoveButton` is missing.

## Rules

- Never call the server or invent a move: use `play.make(move)` with a move from `table.moves`.
- Never animate what a step changed. Keep a card's id and draw it where it stands; the frame slides it there from where it was, strikes, and lays it to rest. Do not use the CSS properties `translate`, `scale` or `::after` on a `Thing` (use `transform`).
- State is on the element for your CSS: `data-can="use|spot|held|no"`, `data-aimed`, `data-held`, `data-fate="dies|perhaps|moves"`, `data-ghost`, `data-acting` (the opponent is using it), `data-struck`.
- `table.lookingBack` is true when an old step is on the screen, `table.coming` is the opponent's step being announced.
- A thing with buttons or its own dragging inside: put `data-own-touch` on that part.
- It must hold at 1728 by 934 and at 390 by 844; the breakpoint is 700px. The board is everything under a 40 px strip, and never scrolls.
