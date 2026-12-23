# What Pelagic still asks of the shared hand

Met by playing Pelagic on `packages/shell`'s hand. Line numbers are of `ui/hand/Hand.tsx` at `yard-trunk` 148408a3f, and the way round of each is in `client/hand.tsx` where no other file is named: it goes when the hand has the thing.

- :576 A BUG: what refuses a press on a `shut` place has no z-index, and the open table's control has 1 (:204), so where the card can also be played on the table the press goes there and plays it. Seen with a guest pressed on a fish that is full: it swam off by itself (client/test/guests.browser.ts holds it). Wanted: it lies over the table's. Round it: `[data-refuses]` in `HandLook`.
- :652 the lifted card has one size and is always drawn: over a place it covers the numbers the play would make there. Wanted: by the place it is over, a size, how far over the pointer, or not drawn at all (DragLayer has `sizeAt` and `clear`). Round it: `heldCss`.
- :487 on a desk a press or a pull on a card that can go nowhere is silent: only its tooltip says why, after a moment. Wanted: the `why` over the card, as for one let go on the table. Round it: `onPointerDown` round `<Hand>` in client/fight.tsx.
- :133 on a phone a tap on a card that can go nowhere opens its tooltip as a page over the game's own `look`, which :487 opens by the same tap. Wanted: the look alone. Round it: `TAP_WHOLE` round `<Hand>` in client/fight.tsx.
- :415 with a look of the game's own, a card of no use tapped to be read stays read until it is tapped again. Wanted: a press anywhere else ends it, as with the shared look. Round it: `PhoneLook`.
- :346 and :619 the number keys cannot be given to the game: in Pelagic 1 to 9 pick a fish. Wanted: `keys={false}`, and no badges. Round it: `fightKeys` takes every digit, `HandLook` hides the badges.
- :78 one `ring` for every place: a creature wants a round one, a card a card's corners, the open table an edge, a place the game draws itself none, and the lit one another colour. Wanted: `ring` as a function of the place and whether it is lit. Round it: `HandLook`.
- :564 the places lie over all of the table, so a ring crosses the number at a creature's foot. Wanted: the game says the layer. Round it: `HandLook`.
- :516 a question that takes several cards cannot show which are picked. Wanted: `picked` on a card (selected, and `aria-pressed`). Round it: `draw` in client/fight.tsx.
- :518 a card's words stay at 14 px and take the room of its picture: at 1728 by 934 Beaked Whale and Black Swallower have none, at 1440 by 800 half the cards. Wanted: the game's own least, or a picture that keeps a share of the card. Round it: the same `draw`.
- :536 the row is as long as its cards, not as its `spots`: an empty place kept at its end cannot be scrolled to. Wanted: the length of the last spot. Round it: `room` in `HandLook`.
- :633 a button beside the question (BACK, while cards are spent down to the limit). Round it: client/fight.tsx draws its own there.
