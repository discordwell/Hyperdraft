# The shared frame: what is still open, what costs a person most first

What new players and the builders of the games ran into in what all twelve games share, as it stood on 29 December 2026. What was mended is not here: the history of `frontend/src/table/` says it.
Each point: what somebody met, in which game, and what to do about it. "Seen" means that somebody met it with their own hand; where only the code or a measurement says it, that stands there.

## Costs a match, a move or a wait

### 1. In a box of cards the one that was clicked is forgotten as the mouse leaves it
Kindling at a desk: a card was clicked once and "Attack" stood on it. On the way to the big button the mouse left the card, "Attack" became "Put back" under the pointer, and the press called the attack off; it would have won. A card one only passes on the way takes the choice away as well. Kindling is mending it for itself (`Keeps` in its folder); no other game was looked at.
To do: clicked once it stays chosen until another is clicked, and a card only passed by shows itself and gives way again (`MoveButton` in `kit/things.tsx`: `onPointerLeave` calls `rest(null, move)` also when `ready` is set). Then take Kindling's own way out.

### 2. A phone held sideways that is a small one (667 by 375) gets the page of an upright phone
Met in Nine Fires, where half the board lay under the edge of the page; it holds for every game that leaves its layout to the frame. The frame asks only for the width (`max-width: 700px`, in `kit/kit.css` and `table.css`).
To do: ask for the shape too, `(max-width: 700px) and (max-aspect-ratio: 1/1)`, and look at all twelve games at 667 by 375. Nine Fires asks for the shape already.

### 3. On a phone, reading another card lets go of what one had aimed
Kindling: "Grow" stood over the shadow; the player held a finger on another card to read it, closed that with the cross, and the first press on "Grow" only showed it again.
To do: a card that is held waits already while another is read; what was only pointed out on the table does not, for the long press calls `drop()` where nothing is held (`play.tsx`). Give the mark back as the description closes.

### 4. Why a card cannot be played has gone by the time one lets go of it
Kindling: a player pulled a card that could not be played and held on for long. The reason came at once and went after some seconds; on letting go nothing was said.
To do: say it once more on letting go if it has gone by then (`note` beside `tug` in `play.tsx`).

### 5. Whoever holds a creature picked out cannot read a shadow
Kindling, "Who comes to the front?": with one picked out by a finger, a tap on a shadow on the wall puts it back. With nothing picked out the same tap tells the card of that shadow.
To do: a tap on what can only be read reads it, also while something is held.

### 6. In a box of cards the mouse needs two presses
Nine Fires, "Who comes back?": every other answer takes one press of the mouse, this one two, for `kit/Choice.tsx` asks `atOnce(m, board, true)` as if a finger pressed.
To do: hand over what really pressed. That changes Clankers, Finance, Minecraft, Pokémon and Yu-Gi-Oh! as well: try the box of each.

### 7. Kindling's way in is the heaviest
Measured, not met by a player: 1.5 to 2.8 MB between its door and the first hand, by the cards that are drawn; 2 are meant (`scripts/table/lead/weigh.json`). Pokémon lies just under that, the other four at 0.4 to 1.5; the games of the second lead were not weighed.
To do: the figures of the first hand at the size they are drawn; they are 980 px high.

### 8. Under words that roll a card cannot be pulled out
A box whose words are longer than the page is rolled by a finger, so a card of the hand under it is read when it is held there, but does not come along. Everywhere else it does.
To do: let the finger pull once the card under it has been read, and roll until then.

## Says too little, or something else than it means

### 9. In "Look back" the box about a card lies over the list
Three players, SCP and others at a desk: with "What happened" open, a card that is read lays its box over the beginnings of six lines of the list.
To do: the box keeps to the board's side of the list (`roomIn` in `kit/Inspect.tsx` knows the strip and the tutorial's sentence; the open list belongs there too).

### 10. "Put back" stands at two places within one move
Kindling on a phone: the bell says "Put back" while a power is held and "Use" once it is aimed, and "Put back" goes over to the spool.
To do: "Put back" at one place from the first moment, the other button empty until there is something to do.

### 11. "My AI plays, I watch" does not say what it wants
SCP's first page, and so every game's: the player did not know what "Your own AI" and "My AI plays, I watch" would ask of them. The first says it under the pointer and a held finger, the second says nothing.
To do: the same for the second, and in both the need first: an AI of one's own that one has to bring.

### 12. A copy of their card covers the round on a phone held sideways
SCP: when a card of theirs on the table is used, the copy that flies up lies over the round and the line of what happens, and its picture was an empty dark square.
To do: it stays under the strip, and it does not fly before its picture has come (`Announce` in `kit/Over.tsx`).

### 13. On the last page the count is of one strength, and nothing says so
SCP: "0 won, 1 lost" after a win on Regular and a loss on Hard. On the first page each count stands under its strength.
To do: the strength with it ("on Hard"), as the note under the pointer says it.

### 14. On a deck one has won with, a large and a small sign
Kindling, and so every game: the large sign means Hard, the small one Regular, and nothing says that the size is the strength.
To do: one size for both (`WonWith` in `YourRecord.tsx`, `data-level` in `record.css`).

### 15. On the last page the number comes later than its word
Kindling, and so every game: for a moment there stands "won" with an empty gap before it. The number that has just grown comes in 1.3 s after its word (`t-record-comes` in `record.css`).
To do: let the old number stand and turn into the new one.

## Looks unfinished

### 16. On the button the sign of the count runs into the word
Kindling's first page on a phone: the small candle touches the tail of the g in "Regular".
To do: two pixels more between the word and the count (`.t-start:has(> .t-record-on)` in `record.css`).

### 17. In the wiki's picture things shine through the last page
Minecraft: opened after a match, the book lights cards that lie under the last page's buttons.
To do: `standsOn` in `wiki/Over.tsx` leaves out what lies under an open list; the last page belongs there too.

### 18. With "Continue" on the door, "Your own AI" lies under the edge on a phone held sideways
Every game the frame lays out: six things for one line. It was left so, because the decks stay in sight; one has to scroll.

### 19. Nine Fires' decks have no names on a phone held sideways
Its nine windows are 36 px wide there and cut every name. The other games have theirs.

### 20. The tutorial makes a place breathe that is the whole board
Clankers: the hall grew by 6 % at each "build" and pushed its lowest numbers under the bench. It holds its floor still by itself now (`lesson.css`); a game whose board is one large place may have the same.

## Never looked at

- The draft's tutorial: whether it ends with a word and a way on, as the frame's own does.
- Where "Once more" stands on a button since it was moved off the button's words (Clankers).
- The seconds of the way in on a real phone. All that was measured ran without a graphics card.
