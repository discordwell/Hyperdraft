# art-opus notes (branch moth/art-opus, ports 47933 driver / 47934 site)
- Window facts: art is 200x100; a cut window shows the middle 200x75 or 200x50, a TALL window (short text) cuts the sides to 128x100 (x 36..164); the kind tag covers x 55..145, y 74..100 on a 115px card. So the point of a picture sits in x 36..164, y 10..74.
- Hex colours only in files named skin* or a skin/ folder (packages/shell/test/theme.test.ts): client/card-art/skin.ts holds the palettes.
- Tools: ~/moth-notes/art-opus/tools (look.sh draws the twelve; frame page).
- Done: 12 pictures + kit, committed on moth/art-opus. Pictures: art-opus/final (big), art-opus/frames (real card frame at 115/150/300, cut and tall), art-opus/game (fan of nine, shop, deck, right click).
- In the hand (120x170) with the words of cards.md: 63 of 92 cards show the picture whole, 27 a little taller, 2 cut (spines, chorus); upgraded 11 cut. At 193 wide (shop, reward) all windows are tall: the middle 128 to 160 of the width.
- Tried and dropped: an upgraded card with its light turned up (washes out contrast); Mirror Bay as a free ring (read as an eye, then a fish); Long Swell as a hill with the boat on top (read as a snowy mountain).
- Before this, a cut window showed the TOP of the picture (grid row taller than the window); skin/pages.ts now gives the row the window's height.
