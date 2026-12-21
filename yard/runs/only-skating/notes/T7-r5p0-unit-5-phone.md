# T7 r5 p0: unit-5-phone notes

- 2026-12-20: started. Read worker.md, brief, architect report, late notes (239 rows, LN257 to LN669).
  Paths: yard/games/only-skating/client/phone/**, yard/games/only-skating/client/test/phone.test.tsx.
- Lane: yard-trunk-lanes/only-skating/graphics (pnpm yard stage where). Scratch: lanes' scratch/T7/r5/p0/unit-5-phone.
- Design (phone fight, box 712x300..932x430 at scale 1): bar PHONE.bar on top; band at foot = hand card
  (0.30 H, 100..128 high) + 6 px pads; band left = Energy + piles (100 wide), right = UNDO over the Sticker (150).
  Stage between, figures on SET levels; the line is one row of 44 px cells at the stage's top-left over Scuff (a phone
  is too short for line under plates). Figures under the line are capped under it. Plates under feet, rising over the
  feet where the stage is short. Fanned hand keeps each spine >= PHONE.tap.
- Own phone bar (phone/bar.tsx): bar.tsx's god marks/spot are 20 px anchors (press floor 44) and its items overflow
  750 px; phone bar = act, health (pages only), coin, parts (<=2 then one item), debts, blessings as one anchor,
  behind, deck, map; gap 6.
- Wrote phone/table.ts (phoneLayoutOf, phoneHandRow, phoneCard, phoneLine). tsc clean on my files (bar.tsx has the
  pages unit's in-progress error).
- Wrote phone/line.tsx (PhoneLine, usePhoneTermTip), phone/bar.tsx (PhoneBar), phone/fight.tsx (PhoneFight,
  phoneLayoutFor via table.tsx placeIn), phone/pages.tsx (PHONE_PAGES: run, reward, rest, fence, study, ending, deck,
  map), test/phone.test.tsx: 32 pass. Fixed in my own work: foes' part starts past the line (figures shrank to keep
  under it); the Last Park's first perch is under the line on a phone, so its lead takes the next perch; plate least
  width a tap; a fan's last card shrinks to a tap so spines keep 44 at 750 px.
- The fight unit already wired table.tsx layoutFor/sceneOf to phoneLayoutOf on a phone box; pages unit wired views.tsx
  to PHONE_PAGES and PhoneFight.
- The phone play spec (packages/shell/gfx/input/phone-play.touch.spec.ts) taps a hand card once to play it (the gesture
  table's click): no "first tap raises". Hand cards are spines on a phone (texts p90 67, max 127 letters; a 72-90 px
  card holds ~50 at 12 px); the whole face shows while pressed, words on a hold.
- grid.tsx's ZineMap draws every stop at 40 px in a phone's room (needs ~400 px height): phone pages draw it at
  zineSize in a box that scrolls both ways (regression test in test/phone.test.tsx).
- Plates stand on their rect's foot on a phone (wrap grows up, not into the band); Scuff's plate runs from the edge to
  the foes' part (320 at most). An unplayable hand card is a words anchor, not a disabled button.
- 34 of 34 in test/phone.test.tsx; tsc clean on phone files (other units' files have in-progress errors).
- Late notes re-read: 239 rows, none added.
