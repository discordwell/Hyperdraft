# What Pelagic still asks of the shared hand

Met by playing Pelagic on `packages/shell`'s hand. Line numbers are of `ui/hand/Hand.tsx` at `yard-trunk` 9aafbac50b; the way round of each goes when the hand has the thing.

- :609 the places lie over all of the table, so a ring crosses the number at a creature's foot. Wanted: the game says the layer. Round it: `HandLook` in client/hand.tsx.
- :555 a card's words stay at 14 px and take the room of its picture: at 1728 by 934 Beaked Whale and Black Swallower have none, at 1440 by 800 half the cards. Wanted: the game's own least, or a picture that keeps a share of the card. Round it: `draw` in client/fight.tsx.
- :707 the held card over a place is laid out at `heldOver`'s size, and at a phone's 60 by 78 two lines of name push its numbers out of its foot. Wanted: a narrow face that small leaves its marks out. Round it: `HandLook`.
- :686 a button beside the question (BACK, while cards are spent down to the limit). Round it: client/fight.tsx draws its own there.
- :652 a card nothing took flies home, and its place shows it whole already, so it is seen twice for 180 ms. Wanted: its place stays as faint as while it is held until `drags.getBack()` holds it no more. Round it: `HandLook`.
- :638 a card under the pointer has a border and does not stir. Wanted: a small rise, and its place under it still takes the pointer. Round it: `RISE` in `HandLook`.
