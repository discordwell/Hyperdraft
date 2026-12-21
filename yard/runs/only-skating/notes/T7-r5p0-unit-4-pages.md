# T7 r5 p0: unit-4-pages notes

- Started. Late notes read: 239 rows LN257..LN669. Lane: graphics (on b970a9691). Paths: client/views.tsx, grid.tsx,
  behind.ts, bar.tsx, offer.tsx, peek.tsx and tests pages, ahead, removal-ends, rest-seen, offer, looked, looked-r2, peek.
- Wrote bar.tsx (act+place, spot kinds, debt board via skin/ui.ts debtBoard, one mark a god with count, useTermTip),
  offer.tsx (gift held out of the dark, god mark+name, price as board picture, violet lower-case line), peek.tsx
  (peekOf/usePeek/PeekPanel, store), views.tsx (OfferedOne with peek, Home in vigil with Velvet's shadow, Shop rows,
  lossLine by act, DeckCard, byForm phone routing), grid.tsx (verdigris pen, kinds tag from pack spot data, key rows).
- Defect found: Home's villain tooltip said "He sells..." (LN629: Velvet is a woman). Fixed; regression test to add.
- Tests updated/added: offer (marks by god, board crack, term anchors, sinister tile), ahead (kinds tag from pack, key
  kinds, band 212 sizes), looked (price as picture, loss line by act, phone routing), looked-r2 (Velvet "She", shadow),
  peek.test (new). All 8 of my files green (74 pass, 1 skip = AIMING null) on the lane as it stands.
- OFFER_BAND 196 -> 212: the sinister tile (gift picture + god row + 3-line gives + board) overran 196 by a few px.
- Peek wired to the fight unit's real upgradesOf (landed while I worked). Visual check in my scratch (SSR markup +
  skin CSS, Chromium under withBrowser): home, stash, run, rest-offer, shop, reward with peek, ending. Fixed: panel text
  uppercased by the button skin; kinds tag moved inside the ring (top tag collided with the stop above); people at home
  stand behind the parts' top edge.
- Shop defect: seven cards in a nowrap row beside the parts column ran 1108 wide at 1024 (L140). Rows + parts row;
  regression test in removal-ends.test.tsx.
- All 8 test files green (removal-ends 4/4 too). tsc clean on my files. Late notes still 239 rows (LN257..LN669).
- Report written: run/results/T7/r5/p0/unit-4-pages.md. Final: 8 files 75 pass 1 skip. Late notes 239 rows at last read.
