# The frame: what your game supplies, and what it gets

The frame owns the pages (`/draft/<game>`, `/play/<match>`), the strip, the opponent's turn, the log, the end, the introduction, dragging, tapping, keys, lines, previews, motion and floating numbers. **A game draws its board and marks what is on it.** Everything is in `frontend/src/table/`; import from `../../kit` and `../../module`. The first boards, `games/hearthstone/` and `games/cats/`, use every piece.

## Your module

`frontend/src/table/games/<id>/index.tsx`, found by its folder name: there is no list to add it to. It loads when its page opens. It is served as soon as `src/table/games/<id>.py` exists too. Beside it lies `sign.ts`, what a match won or lost looks like ("The record").

```tsx
export default defineGame<MyBoard>({          // MyBoard extends Board: the JSON of your board()
  id: 'depths', name: 'Depths', line: 'Hunt what you cannot see.',
  theme: { '--t-ground': '#0d3b4a', '--t-ink': '#eaf6f2', '--t-accent': '#f2c14e' },   // table.css lists them
  Board, Face,                                // Face draws one card: { id, card, size: 'tiny'|'hand'|'unit'|'large' }
  intro: [{ title, text, picture }, { title, text, picture }],
  // all of these have a default:
  Picture, DeckFace, DoorTop,                 // the door: its picture, a deck's face card, something above the decks
  Art,                                        // a card's picture in the wiki, for a game that draws its own (its `art` is "cat:tabitha")
  Run, after,                                 // a page over several matches (`/draft/<id>/run/<run>`), and where a match of one leads back to
  terms: { Taunt: 'Must be attacked first.' }, about: (card) => ({ text, now, line, flavour, terms }), says: (card, where) => ['name'], wiki: true,   // see The card under the pointer
  spoken: { Bed: 'You wake in it.' },   // only where a card's text is not to be read for `terms`: keywords that are everyday verbs ("it burns the first thing")
  signs: (text) => withSigns(text),           // how "{2}{W}" in a text or a cost is drawn in the wiki
  tell: (step, before) => 'plays Fireball',   // a step in the log, after the name of who did it; from its verb on
  beat: (raw, board, step) => raw.what === 'hit' ? { kind: 'strike', source: raw.by, targets: [raw.to], set: { [`${raw.to}.health`]: raw.left } } : null,   // see Beats
  cause: (over, last, page, whose) => `${whose(over.won ? 'foe' : 'you')} hero fell`,   // "Your hero fell", "Warrior's hero fell"
  Story,                // optional, on the last page in place of the last move: how the whole match went ({ steps, onRound(n) looks back at step n })
  emptyDeck: 'Every draw from an empty deck hurts.', calmDeck: false, // what running out does; `calmDeck` where it costs nothing
  turnName: (board) => 'Round 3 of 9', yourMove: () => 'Your turn', banner: () => null,
  endMove, endWord, pickWord, stopWord, modeName, dies, // which move ends the turn; its word; the button's word for an answer pointed out, and for doing without the target a card may have; what a mode is called; what counts as dead
  ends: (steps) => 1300,                      // how long the last blow is seen before the last page comes, in ms
});
```

**On the shelf** (`/` and `/draft`) a game is a box: its name and one sentence in `frontend/src/shelf/cards.ts`, and a picture of its board, `node scripts/shelf/shoot.mjs <id>` against your server with the client built (it lands in `frontend/src/shelf/pictures/`). `--look <folder> <id>` shows every candidate; say in `scripts/shelf/games.mjs` which is the best. Take it again when your board changes. A new game waits in `COMING` in `cards.ts` until its screen is there.

## The kit

`Board` gets `{ board, table }`. `usePlay()` gives the rest anywhere inside it.

| Piece | Use |
|---|---|
| `<Thing id={id} className="unit">` | Anything with an id a move can start from or be aimed at: a card, a unit, a hero, a power button. It becomes draggable, tappable, focusable, lit, readable on hover, and shows a skull or "?" in a preview. |
| `<Place name="pile_nap">` | Somewhere a move's `placement` can be. Also clickable by itself when the move has no source. With `exact` it must be hit: a card that can only go there does not go there from the open board. **`theirs="hearth"` is what the other side's moves call it**: put it on their hearth (which has no `name`), or on yours too if you share it. Their moves light only that. |
| `<Row prefix="">` | Units side by side whose gaps are the placements "0", "1", ... The nearest gap is meant. |
| `play.zone('you.minions')` | The ids to draw there, **with ghosts** of what the previewed move would bring: `.map(m => <Thing key={m.id} id={m.id} ghost={m.ghost}>)`. Take the card with `play.card(id)`: it can be undefined ("?"). |
| `<Stat of={`${id}.health`} />`, `<Stat of="you.life" />` | A number of the board by its path. What a move would make of it stands beside it from the aim until the blow makes it true; then the number counts there and the difference floats off beside it. `floats={false}` for mana and counts, `good="down"` for costs, `quiet` to hide 0, `late` for a board with blows of its own. |
| `useSeen('you.life', late?)`, `useArrival(value, then, late)` | The same for a number or a bar the game draws itself (the second for one the board works out): `{ now, then, went, came }`. Draw `now` large, it is the truth; `then ?? went` beside it, and let what `went` go into the number. Never draw what is foreseen in the place of the number. `play.preview` itself is held until its blow has come, `preview.move` says of which move. |
| `<Hand />` | `you.hand` in a fan that fits. Give it a width; `--t-card-w` sizes the cards. |
| `<Controls />` | Undo and End turn. **Stand it by your hand.** Without it the frame puts one in the corner. |
| `<MoveButton move={m}>` | A move that is neither: "Pass", "Draw a card". Resting on it previews it. |
| `<Pile of="you.graveyard" label="Your graveyard" />` | Count and top card, opened by a tap. Pointing at its picture reads the card on top, pointing at its number says how many lie there and `says`: what lies there, true of a full one as of an empty one. With a number (`you.library`) it only counts; pointing at it says how many are left, and your module's `emptyDeck` ("Every draw from an empty deck costs 1 life"). Open, it is a panel beside the pile (see Panels). |
| `<CardFace name art cost left right />`, `<Painting art width />` | A plain face (painting full, `--t-frame` colours it) and a picture: `art` is a path under `/api/pic/`, such as `card/depths/submarine_fleet/x.png`. |
| `<Arrow from={id} to={id} />` | A lasting line between two things: who blocks whom, what a spell on the stack is aimed at. `good` makes it green. |
| `<Choice moves>`, `<Sheet>` | Pick one of these moves, as cards or words; a panel. |

## The card under the pointer

`kit/Inspect.tsx` does it for every game, under 100 ms, and a finger that rests on a card gets the same. One picture, never two:

- **A card of the hand** comes up itself: your `Face` at `large`, standing on the window's lower edge, its neighbours aside (`makesWay` in `kit/read.ts`). It can be taken from there.
- **A thing on the table** stays as it is. Beside it, never over it, stands what cannot be seen on it. One smaller than about 84 px is held up with its picture, unless its words are printed on its face and would be too small there.
- **One of several to choose from** (`data-look` on its element, or anything in a `Choice`, a pack, an open pile) stays where it lies, and what is told stands at its foot or head and covers none of the others.

What is told is on a strip of your game's own stuff, in `games/<id>/read.css`: `.t-read-words` is the strip, with `-name`, `-line`, `-why` (it cannot be played), `-text`, `-terms`, `-flavour` in it; `.t-read[data-up]` has the card over it, `[data-side]` says where it stands, `[data-pinned]` that it is held open. `--t-read-w` is how wide a card of the hand comes up, `--t-read-words` how wide the strip may be, `--t-read-small` the picture of a small thing, and `--t-read-beside: 1` puts the words of a card of the hand beside it at a desk too, not under it. At a desk no letter under 16 px.

What the module says:

- `about(card, id, board)`: `text` (what is printed; where a card is theirs and says "you", its other reading: `toReader(card)` in `kit/sides.ts`), `now` (what is on it now), `line` (its kind), `terms` (words it has that its text does not say), `made` (what it is made of, drawn by you).
- `says(card, where)`: what the face says already in the `hand`, in a `row`, on the `table`: any of "name", "line", "text". That is not told again.
- `plain`: words of `terms` that the first two pages explain and the table shows. They are told only when somebody touches them in a card held open.

On an element: `data-small` holds a large thing up with its picture all the same (a shadow that will be somebody), `data-small="no"` never; `data-says="name"` is `says` for this one; `data-asks` on a question of yours keeps the strip off it.

**A sign that is no card** (an icon, a number, a pile, a place, a button without words) is explained on the same strip by whoever rests a mouse or a finger on where it is drawn. A game has three things to say, on the element that draws it:

- `data-say` (or `title`): what it means, in one or two plain sentences with its number in it. That is all that is told: a word of `terms` in it is explained when it is touched (a right click holds the strip open for a mouse). No hover handlers and no `note` for that: `note` is only for why something cannot be done.
- `aria-label`: what it is called, with its number ("Their deck: 23"). Without a sentence it is told instead, with what `terms` says of the words in it; and its number comes before a sentence that lacks it ("1 money. It pays for cards.", "Matches left: 3. Each breaks into one cell."). A bare number is no name.
- `data-own-touch` beside `data-say`: a sign on a card that is told of by itself. Every other sign on a card belongs to that card: what it means is a line on the card's strip, and the first one when the sign itself is pointed at.

Of what lies on each other the uppermost is told, a small sign too that lets the pointer through to what lies under it; one that has only a name leaves the answer to a card under it. A plate drawn outside of its card's element wants `data-look` with the card's id. What has been said once (by the card's words, by the sign's name) is not said again, and a word alone on a card's sign is told only if it is one of `terms`, with its meaning.

A finger that has rested as long as one that asks plays, answers and presses nothing when it is lifted, whatever lies under it; a card taken up before stays taken up.

On a phone a card taken up out of the hand covers none of these signs, no number of yours (`stat:you.…`), no button and no place it can go to: it rises less there, or stands aside (`upFrom` in `kit/clear.ts`).

## Panels

What opens over the board (an open pile, a choice, what happened, the menu, the first pages, any `<Sheet>`) is made of the same stuff as the strip a card's words are on. All have the class **`t-stuff`**: your `games/<id>/read.css` says there what it is, its ground, edge, corners, its `font` and the colour of its letters; `.t-read-words` adds only its room, and **`.t-stuff.t-large`** what is larger on something as large as a table (a plank, a lead bar, a screw). `--rim` is the room at the edge of a small one, and `--key`, `--key-ink`, `--key-edge`, `--key-round` are what can be pressed on it: a slab, a strip of tape, a pane. `--mine` and `--theirs` are the marks of the two sides in what happened, if the theme's are lost on your ground; `--rim-phone` is the edge of a large one on a phone.

- `.t-sheet` never scrolls, `.t-sheet-body` in it does: what you draw on `::before` and `::after` of the sheet stays where it is.
- **An open pile** (`<Pile>`, or your own `<Sheet from="zone:you.graveyard" lies={n}>` with `.t-sheet-cards` in it) stands beside its pile and never over it, its cards as large as there is room for (`kit/tray.ts`), at most `--t-lie-w`. It comes out of the pile and goes back into it. `data-of` has the pile's key, for one that is theirs. `--lean` on each card (-1 to 1) is how crooked it lies, if your cards are laid down by hand.
- **A choice** (`<Choice>`) comes out of the thing it stands by. It keeps off what can be aimed at, and off whatever you mark `data-weighed` (a life that the choice may cost), where there is room beside. Cards that are held out to you, with no thing to stand by, have the card that asks beside them (`.t-choice-by`), unless it stands on the board: then they come out of it. A picker of your own is made of it by the same two classes.
- **A panel of the strip** (`<Sheet opened="menu">`) comes out of the button with that `data-opens` and goes back into it: `log`, `menu`, `intro`, `call`. At a desk what happened stands at the side and is only as tall as it must be, and the menu hangs under its button: the match stays in sight behind both.
- A panel is off the page the moment it is closed; what goes back into the pile is a picture (`.t-goes`).

## What moves by itself

Every `Thing`, and every card of a `<Hand>`, has this without asking; a game that draws its own hand has it too, as soon as its cards are `Thing`s.

- **A card in the hand** comes up large under the pointer and its neighbours make room (see The card under the pointer). Taken up, it hangs on the pointer (`kit/carry.ts`): it lags, leans the way it is pulled, and throws a shadow that says how high it is. `.t-held` holds it: `data-aimed` while something will have it, `data-falls` once it is let go, `data-from` "hand" or "table". A card whose move asks for a target stays raised, and a line goes from it (`data-raised`). For a finger it hangs above the finger.
- **Let go**: over its place it goes down there; not played it goes home, refused it shakes its head first. The thing itself has `data-carried` as long as it is with the pointer.
- **It comes down** with a weight, and what stands beside it feels it. At that moment the thing sends **`t-lands`** (it bubbles; `detail`: `id`, `heavy` 0 to 1, `x`, `y` in the window): hang your dust, sparks or light on that. `heavy` is read off `cost`, `value`, `level` or `power`; the module's `heavy(card, id, board)` says better.
- **Drawn cards** come from the element bound as `zone:<side>.deck` or `.library` (a `<Pile>` is), one after another, back first. The back is your `Face` without a card.
- **The first hand is dealt**: once the board can be seen, the cards of `you.hand` come out of that same pile, one after another, turning over, 0.9 s for all of them; each is heard as it lies down (your voice `dealt`, which touches the table 0.05 s into it). It is so from the door, at "Again", in a draft's match and for a new hand; never for a match taken up again in the middle, or when one looks back. A card can be taken as soon as it lies. Until the last has left the deck their first step and "Your turn" wait. With less motion the cards lie there, and one `dealt` is heard. A game that deals its first hand on its own says `dealsItself: true` in its module: the frame then moves nothing, and says your `deal` once.
- **What dies** lies there for a moment (`data-gone` on the thing itself, which the frame lays to rest), and then the gap closes.
- **A blow** (a beat or a step of kind attack, strike or fight, from its `source` to its first target) draws back, drives, holds for a moment where the two touch, and goes home; who is struck is knocked away along it, as far as it was hard. `kit/strike.ts` has its times, and everything that comes of a blow falls on its contact: the hit is heard, the number flies off (larger for a great blow), what dies begins to fade, and who is struck sends **`t-blow`** (it bubbles; `detail`: `by`, `at`, `x`, `y`, the way of the blow `dx`, `dy`, `heavy` 0 to 1). Both have `--blow-x`, `--blow-y` and `--blow-heavy`, the striker `data-striking`, and the other `data-struck` from the contact on. `strike(source, target, { by, at, heavy, has })` from the kit does the same whenever you call it.
- **Your own blows**: `data-own-blow` on your board's root, and the frame sends nobody at anybody. Say in the module when yours land, `lands: (beatOrStep, has) => ms`: the frame's sounds, numbers and deaths then wait for that moment.
- **A thing you bring in yourself** has `data-own-way`: the frame leaves its way to you.
- **From page to page** (`turning.ts`) the old page stays until the next one stands: its code, match, letters and pictures (`<img>`, CSS backgrounds) are fetched and decoded first, then one fades into the other, and a box on the shelf opens into the picture of its door. A door or board that paints itself (canvas, WebGL) says **`data-arriving`** on any element of it until its first whole picture is there; that is waited for, 1.5 s at most. **What stands on both pages goes over**: `data-crosses="you"` on the card of your deck on the door and on that deck on the table, and it flies from the one to the other in half a second as the page turns, before the first hand (any word; the same word on two elements, each of them seen; the last page to the next match too). A card that turns over as it arrives must not have `opacity` in the same animation: it is flattened then, and one sees its face through its back (Pokémon does it, `Turn.tsx` and its door). Go to another page with `useTurning()`, not `useNavigate()`; links do it by themselves. Nothing is told, dealt or heard behind the old page: while anything lies over the board (that, the first pages, an empty seat) a hidden `.t-covered` is in the page, and a deal of your own waits for it to go (`.t-table:has(.t-covered) .mine { animation-play-state: paused }`, or `useCovered()` in React). The mouse that rests where the last page was pressed points at nothing of the new one until it is moved (`atRest.ts`).
- **Whose turn it is** is lit at the same place in every game: a light along the near edge for yours, along the far one for theirs (`kit/Turns.tsx`), and at the change it goes over the table from one to the other. It reads the board's `active`; the module's `whose(board)` says better. The colours are the theme's `--t-turn` and `--t-turn-foe` (else `--t-can` and `--t-bad`). A board whose own light goes over has `data-own-light` on its root and keeps that way over to itself.
- **The turn changes** is one moment in all twelve, under a second, and nobody waits for it: a sign swings in ("Your turn" down to you, "Their turn" up to them; from the third time on in a breath), `turn` or `theirs` is heard as it lands, the big button turns over to its other face, and their first deed waits until the sign has been read (`GOES_OVER` in `pace.ts`). `banner` is not asked while the turn is theirs and you only answer in it. The sign is a plate of your panels' stuff; `.t-banner` and `.t-banner[data-to=foe]` place and dress it, `banner` and `theirBanner` say its words. Made of something better, it is `TurnSign: ({ to, words, brief, ms }) => …` in your module, or a scene of your board's that begins with **`t-turn`** (it bubbles from `.t-play`; `detail`: `to`, `ms`, `brief`; sent also where `banner` is `''`). A button that is no plate and must not turn over has `--turns-over: none`.
- **Great things have the table to themselves**: who fell is down before the next blow, one that became something else is looked at for `BECOMES`, and what a card did that was held up is seen. How long one of yours takes (a giant that grows, points that are counted) your module says in `leaves(step, before, next)`, as a part of the pace: neither their next step nor your turn begins before that. Your own next move waits for nothing.
- **What cannot be used** comes up a hand's breadth when it is pulled and springs back, or shakes where it lies when it is pressed (`kit/tug.ts`), and the reason stands on your panels' stuff. A board that does it itself has `data-own-refusal` on its root and reads `play.notes` (`at`: "thing:c12", `words`).
- **A match ends** `ends(steps)` ms after its last blow (1.3 s if the module does not say): the light goes down, and the page about it stands up from the table.

## The turn that cost a lost match

After a lost match, in a game that has counted for it (`TABLE.md`), one line comes on the last page when it is known, some seconds after the page: "Turn 4 cost you the most". Pressed, it puts the page aside, and that turn is played again on your board, a move at a time like the other side's (`table.replay`, `table.replayed`); the big button then says "Better", and the same board is played the better way; then "The end". The strip has both ways and the way back all the while (`Again` in `Match.tsx`). A board needs nothing for it: `table.over` is null meanwhile, no move is offered, and the steps are steps like any others.

**Your `Ending` gets it as `dearest`,** a button `.t-end-dearest`, null until it is known and after most matches for good. Give it a place of its own where its coming moves nothing: Nine Fires lets a small pane down on two chains under the rest. Without an `Ending` it stands at the foot of the sheet, whose room is kept for it.

## Moves become touch by their fields

- `source` is what is picked up; then `placement`, then each of `targets` in order, is asked for one at a time; then `modes` or `x`, if several moves are left, in a Choice.
- A move with a source and nothing else is played by dropping the card anywhere on the open board. Beside other moves that need a place (burn it in the hearth), the open board still means this one.
- **One thing with several uses** (attack, line up, borrow 1, borrow 2, an ability): what can be aimed at lights up, and the rest is listed beside the thing, those that cannot be made now with their `why_not`. A thing on the board whose one use is drawn on it (a hero's power): `again` in `index.tsx`, and a finger touches it twice instead, the first time to see what it does.
- **A `placement` no `Place` or `Row` stands for is a choice in words**: "Summon" or "Set face-down", which colour a land gives. So leave such a place out, or draw it as a `Place` and it is dragged to.
- A target that stands nowhere on the board (a card of a used pile) is asked for in a Choice of those cards' faces, after the answers before it; what they all come to alike is previewed before that.
- A move with no source and a place or target lights that place or thing directly.
- A disabled move's `why_not` is what the person reads when they touch the thing, or let its card go over the target or `Place` it names. Several uses with several reasons: each with its reason, or the one your `refusal` picks. It goes with the next touch.
- **A click or a tap never spends a card.** It takes a thing up, and again on the thing or over the hand puts it back; a drag into play or a second click there makes the move. Where the board writes at what is held what letting go would do ("Play", "Lay"), it has `data-lets` on it, and that word hangs over the thing's upper edge: a finger on the word does what it says, and one on the rest of the thing puts it back. A thing on the table with one use that needs no target has that use listed beside it. Something that is asked for is pointed out by the first click and given by a second (never two quick ones) or by the big button. What a finger's first touch on a target or a place has shown is made by a second touch there or by the big button, which then says what it does ("Attack", `doesOf`; `pickWord` where the module's `fires` says so, nothing where `fires` is `false`), and Undo's place puts it back. What answers a question is a move with no source, or one of kind `pick`, `choose`, `open`, `promote` or `drop` whose `source` is the card that answers ("Which of them do you burn?"). That card's `placement` lights up too, and a drag or a click there gives it as well; one that could go to several places is taken up instead. Name a question's moves so, and nothing else. Only marks that can be taken back (`toss`, `mark`, `stop`) go at once, and what the module's `atOnce` says one click is the whole answer to; of several ways in a Choice it says so for a finger's first touch, where each is drawn as what it comes to (`modeName`). A board that listens to the pointer itself keeps to this.
- **One move at a time.** `table.act` answers when the server has: a move the line loses is sent again until then, and nothing else is made meanwhile. A thing clicked in that time, or the end button, has its turn afterwards; a card dragged while only your own last move is still being shown ends the showing and is taken up at once; dragged and let go before the server has answered, it says that the last move is not over yet. While a move is on its way `table.moves` is empty.
- **One pointer acts at a time.** A board that listens to the pointer itself compares `pointerId`: on a phone another finger may rest on it.
- **A deck running low** says "3 left" from five cards on, "Empty" at none, wherever a `<Pile>` shows it, and a move that would take its last card says so there (any element bound as `zone:you.library` or `zone:you.deck`).
- **No sentence stands on the table** (the owner, 23 December 2026: "an icon with numbers is all you need"): what the end of a turn leaves open or threatens is a sign with its number where it belongs, explained under the pointer and by a held finger. The frame has no reminder over the end button any more.
- **The big button** by the hand is the move of kind `end`, `end_turn`, `pass` or `done`, or the only one that starts at nothing ("Let it hit", "Attack with two"). `endMove` picks another; `endWord` words it. Where a move takes one card of several (an opening hand swapped card by card), `gathers: { kind, word }` lets a click mark the cards, and the button then makes all of those moves and its own.
- **Another way to the same move**: the module's `moves(all, board)` gives your moves as a hand is to find them, one at another `placement`, or once more from a card of the hand (SCP: a press on a monster that is ready is the lock, and a card let go on a laid one is the Archivist's trade). They keep their `id`.
- **A view that changes under a mouse at rest** (a door in a corridor, a page of your own) calls `newView(el)`: what was being read closes, and nothing opens until the mouse moves on. The last page does it by itself.
- **A move nothing on your board leads to is offered in a panel by the frame**, so nobody is ever stuck. If you see that panel and did not mean it, a `Thing`, `Place` or `MoveButton` is missing.

## Beats: what happens inside one move

A fight, a round of wages or a chain of effects is one move with many parts. `TableGame.beats()` on the server lists them in order, and the frame shows them one at a time before the step's board: for the person's own moves and the other side's alike. A beat is `{ kind, ... }` with whatever fields the game likes; the frame draws these:

| Field | What is seen |
|---|---|
| `source`, `targets` | A line from the thing to each target, a ring round the target. With a `kind` such as `attack`, `strike` or `fight` the source goes at the first target. |
| `set` | Values of the board from this beat on, by path: `{ 'c12.health': 2, 'you.life': 17, 'foe.minions': [...] }`. The number changes there and then, the difference floats off it, a unit that left a list falls. |
| `words` | Said at the targets, for what no number says: "Guarded", "Countered". |
| `good` | It is good for whom it happens to: green, not red. |
| `shows` | A card (its id) held up with its words while the beat lasts: what sprang, what was turned up. The `source` of a beat of kind `trap`, `spring` or `secret` is held up by itself. |
| `drawn_from` | Out of what the card it shows comes, its back up: a key of `el` such as `zone:foe.deck` (Nine Fires' card off the top of a deck). Without it: from where it lies, or out of a hand. |
| `lasts` | How long it stays, against the others: 2 is twice as long. What a board draws of a beat goes by `table.beatMs`, the time this one really has. |
| `down` | The card that was played stands on the board from this beat on, and is no longer held up over it. |
| `sound` | Which sound it makes; null for none. Without it the numbers say (see Sounds). |
| `says`, `by` | Its line in the log. With `by` ("you" or "foe") the frame puts the name before it: `by: 'foe', says: 'springs the trap Jaws'`. Without `says` the line is made of the names, `words` and numbers; with null it has none, because the step's own line tells it. |

If the server's beats have other fields, the module's `beat(raw, board, step)` turns each into these, given the board as the beats before it left it. Without it, only those that already have `targets`, `words` or `set` are shown. **Null leaves one out**: show what a person would want to see happen, not all that did. Put any fields of your own in the beat too: your `Board` can read `table.beat` (the one happening now) and `table.beats` (those so far) and draw more. The step's own `board` always comes last and is the truth.

## The first lesson

Every game has a tutorial behind the button on its door: four to six small steps on the real board, in the first turns of a real match dealt from a fixed seed, always on Regular. (The draft's begins with its first pack: `learn` in `module.ts`; its `lesson.json` then stands over the first match with the deck that was drafted, so its lines have to fit any deck.) The frame draws the slip (a row of its own over the board, so it covers nothing), points out what is meant, and leaves at Skip or after the last step. You supply:

- `games/<id>/lesson.json`, given to `defineGame` as `lesson`: a `seed` for the decks of the first match (or for the two in `decks`, if they make it shorter), and for each step `say` (one sentence, at most sixteen words) and `do` (`kind`, `card`, `at`, `by`, whichever matter: see `Act` in `lesson-steps.ts`). `"card": "it"` is the card the step before was done with, and `{card}` in a sentence is the name of the card it means, which alone is lit then ("Take {card} back" names the one that can be played again at once). Any other braces are a path of the board, and what stands there is said ("Feed {you.front} a card"): a rule that the lesson needs is worked out in the game's `board`, never on the page. `or` is what does as well; `else` is what to try first where the step cannot be done yet; `if` holds a line back until the board says so (`{ "clock.now": "night" }`; of a number it wants that many or more, of 0 none), for the other side does not always play the same; `beside` holds one back until something else can be done too ("Save Shock for their turn" needs a Shock that could be cast); the lesson's own `else` helps at any step; `before` is an opening hand kept for the person; `later` is said when only the end of the turn is left.
- Its dress, if the slip's own is not enough: `.t-lesson` in `games/<id>/lesson.css`. What is meant breathes by `scale`; where your things must not be scaled, let something on them move with `animation-play-state: var(--t-lesson, paused)`.

`python -m pytest tests/table/test_lessons.py` plays every lesson on the real rules, by whoever follows it and by whoever does something else; what a line says of the board is held against it by the claims in `IS_SO` there. A newcomer should win the match (`python -m tests.table.lesson_play <id> won 40`). When a deck or a rule has changed and it fails, `python -m tests.table.lesson_play <id>` looks for another seed and `python -m tests.table.lesson_play <id> =<seed>` tells one move by move. At the table, a lesson that no longer holds says nothing more and is gone.

## The record

The frame keeps how the person's matches went and shows it by itself: on the door (which decks they have won with too), at the end of a match and on the game's box. **A board needs nothing for it.** `frontend/src/table/record.ts` counts, `YourRecord.tsx` draws: one sign for each match, the game's own, whole if it was won and spoiled if it was lost, Hard large, Regular small, and how many were won in a row as a number in a laurel. **The sign is the one thing a game says**: `games/<id>/sign.ts`, one line that names a drawing in `MatchSigns.tsx` (`({ won }) => <svg …>`, no size of its own; `--sign` gives it). It is a file by itself because the shelf shows it and loads no game. A match given up is a loss; one that was only watched, broken off by the game or left standing does not count; one against the person's own AI is kept apart.

A game whose matches come in a run says when a run has ended, and the strip then shows runs, not matches: `countRun('draft', { id, level, won: 2, lost: 1 })` from `record.ts`, once an id, and only for a run this browser played (the draft does it in `keep`, `games/draft/run/api.ts`). At the end of a run `<YourRecord game="draft" />` is the strip.

## Sounds

Every sound is drawn in the page, none is a file. A game without a sound of its own has the frame's, paper on wood (`table/audio/common.ts`), read off the board by `heard.ts`: a card leaves a hand (`play`), touches the table (`down`) or comes to a hand (`draw`); `life`, `health` and their like go down or `damage` up (`graze`, `hit` or `slam` by how much of a whole life it is, `hurt` where it is the person's); armour or a Shield goes instead (`blocked`); a card dies by your `dies` (`fall`); the turn changes hands (`end`, `theirs`, `turn`). Where that reads your game badly, name one on the beat: `{'kind': 'lands', 'source': cat, 'sound': 'hit'}`, or `'sound': None` for silence.

A game's own are in `games/<id>/sound.ts`: `voices` (the frame's names in its own stuff, and names of its own), `rooms` (the place that is heard under it all), `room(moment)` which of them, and `hears(moment)` for cues the frame cannot know. A component says one itself with `say('weld', { pan, after, gain })`, and `say('laid', { touch: id })` is heard at the moment the thing with that id touches the table.

- **How loud** a sound is follows from what it tells the player: a voice names its rung on the one ladder of all games, `level: 'blow'` (`table/audio/ladder.ts` has them all, from the blow that ends the match to the pointer, each with its words). A cue's `gain` is for the weight of the one thing (a giant, one point or ten), a few dB. Theirs is as audible as yours. How loud all of it leaves the page is one number, `LOUD` in `audio/player.ts`; do not make up for it in a game. A place has -18 to -24.
- **A blow** has a click (what touches), a body (60 to 160 Hz for something heavy, 200 to 400 for something light) and a tail that says the room. What is heard most often is the softest and the shortest, and has three takes (`variants: 3`).
- **One thing is heard once.** The frame says `down` only if nothing else was said in that moment and the game has one. A game whose things say themselves how they come down has none.
- **A place breathes and does not hum**: no tone that stands, nothing that comes round within half a minute, and two or three things that happen far off now and then, each from its own side.
- `node hear.mjs <game> [voice]` (in `frontend/`) measures loudness, peak, clicks and how long each holds the page, and says which voices stand beside their rung. With a film of a match (`FILM=1`, `scripts/table/lead/play.mjs`) `--film ../shots/film-<game>-desk/film.json` prints the match as it was heard: how loud and how often each voice was, and what drowned it.

**Music.** Every game is to have its own, made of what its world sounds like, no two alike (the owner, December 2026). Depths has the first; a game without one is as it was. The player is the frame's and written once: `audio/band.ts`.

- **What a game gives:** `games/<id>/music.ts`, a `Music` (`audio/types.ts` says each field; `games/depths/music.ts` is the example), and in its `sound.ts` one line beside the `rooms`: `music: () => import('./music')`. It is fetched only when it is to be heard. And a line in `CREDITS` (`src/wiki/entries.py`) that says where it is from: ours, drawn in the page, or whose, and that it is free for any use.
- **It is notes, not a recording.** `instruments` are tones drawn like voices, once, in idle moments and after the first take of every sound (Depths: 31, 13 MB, about a second); `begin(seed).bar(scene)` writes the next bar. A bar is laid a second ahead and only played: nothing is drawn while a match runs, and a page that stands still for less than that second is not heard to.
- **It follows the match by `scene(at)`:** what belongs to a scene enters with the next bar. Somebody near the end is not the same for you and for them.
- **It ends.** With the blow that ends the match it breaks off into `ends.holds`; `ends.win` and `ends.loss` are laid with the sound `win` or `loss` of the last page, counted from its first moment, and are written to that sound's own notes. So choose the key by the sounds the game has.
- **It is under everything:** -30 LUFS, 14 dB under a common blow, 5 dB less for a great one and 9 for the last. Nothing in it may sound like something that tells: Depths' Sonar in the music is an octave under the one that finds somebody, and the ship's bell is left out, for that is your turn.
- **It begins after the first press, and slowly. The switch for all sound mutes it** and is in sight wherever it plays: in the strip of a match, and by itself on the door, a draft and the road as soon as the game has a music (`MuteHere`). Look at your door with it at all sizes. Under the wiki, which covers the switch, the music rests. The slider is in the menu, one for all games; at 0 nothing is fetched, drawn or counted. A page in the background is silent, and it goes on from there.
- **Proof:** `audio/pieces.test.ts` holds the notes of every game's music against each other: a rub (`meant: true` where it is one on purpose), mud below, a note without a tone, a loop. `node hear.mjs <game> --music` measures every scene: how loud, what may pierce, what a small speaker loses, how often a bar comes back in ten minutes, what it costs. A film (`FILM=1`) has `sound.webm`, all that left the page, and `--film` says which sounds the music covered. Whether it is beautiful only an ear can say.

## Watching, and an AI in a seat

The other side's moves are shown one at a time at the pace the person set. A card it plays, or uses for what its words say, is held up large with its words (`about().text`): the first time for as long as those words take to read (up to two and a half seconds), and just long enough to be known again after that, in later matches too: the browser remembers which cards it has shown (`memory.ts`, by name and text, so a card whose words change is new again). The same where `reads(step)` says no: it only burns, or pays for something.

**How long each thing takes** is worked out in `pace.ts` from what it is to the person, and a game sets nothing for it. What falls on them (a blow, a thing of theirs that dies, a line that points at them) has the most time; what happens to the other side's own things less; a count that changes (a card drawn, mana) a moment; a step that changes nothing anybody can see none. The third of a kind in a row is quicker than the first, and a turn that goes on for long speeds up. What their last deed took from the person is seen before “Your turn”. So send small things as they happen, each a beat of its own, and use `lasts` only where your drawing needs it. `pace.test.ts` works out whole turns of recorded matches.

The card held up comes from somewhere (`kit/shown.ts`): from where it lies on the table, or out of the other side's hand with its back up (your `Face` without a card), turning over on the way. While it is read it never stands: it goes on slowly toward what it is for (its place, whom it is aimed at, its pile), over none of it, and from there into its act (`kit/drift.ts`); where that is none of the things, a beat says it (`toward`, a key of `el`); the pointer on it stops it. `drifts` in your module says how it goes at your table: `slides`, `heavy`, `floats`, `swings`, `blown`. So ask where it is when you take it on from there, in the moment you do, and not once as it comes. Say with `data-their-hand` where they hold their cards, if that is no `zone:foe.hand`. `data-own-shown` on your board's root: how it comes up is in your CSS. It goes from there to its place or its pile by itself (`kit/motion.tsx`).

The card held up moves off whatever it is aimed at (`kit/clear.ts`), from where your CSS puts it. On a phone the strip has two lines for a step's words, or three small ones: about 100 letters.

A click goes on at once. Do not draw the words on your `large` face as well. In a watched match (`table.page.watch`) both sides are shown so, nobody's things can be picked up, and there is Pause in place of Undo: a board needs nothing for it. While the introduction or the panel that connects an AI stands over the board, nothing goes on behind it.

## Rules

- Never call the server or invent a move: use `play.make(move)` with a move from `table.moves`.
- Never animate what a step changed. Keep a card's id and draw it where it stands; the frame slides it there from where it was, strikes, and lays it to rest. Do not use the CSS properties `translate`, `scale` or `::after` on a `Thing` (use `transform`). With `data-leap={60}` it jumps there, 60 pixels high, instead of sliding. A number whose blow takes a while to get there says so in ms with `data-late` on its `stat:` element: the change flies off it then. One that goes back to what it was by itself (a bonus of the turn has run out) has `data-fades` on it in the moment it changes: no number flies, and nobody seems hit. What a person drags goes back where the board marks an area with `data-hand` (their own half of the floor, say).
- While something is aimed at a thing, `play.zone` gives no ghosts, so that nothing slides away under the pointer; only a unit put down first stands where it was put. A card that will die has its skull and no forecast numbers.
- State is on the element for your CSS: `data-can="use|spot|held|no"`, `data-aimed`, `data-held`, `data-fate="dies|perhaps|moves"`, `data-ghost`, `data-acting` (the opponent is using it), `data-struck`.
- `table.lookingBack` is true when an old step is on the screen, `table.coming` is the opponent's step being announced.
- A card drawn outside the board or without `Thing` (in a panel of yours) can be read on hover and long press too: put `data-look={id}` on its element.
- A card new in a hand flies from that side's deck if `<Pile of="you.library">` (or `you.deck`) stands on the board; one that dies fades where it stood; one that goes to another zone flies to that zone's `Pile`.
- A thing with buttons or its own dragging inside: put `data-own-touch` on that part. Resting on it does not hold the card up to be read.
- It must hold at 1728 by 934 and at 390 by 844; the breakpoint is 700px. The board is everything under a 40 px strip, and never scrolls.
