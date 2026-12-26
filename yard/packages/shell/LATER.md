# Ideas for the shell and the wiki, for later

Nothing here is begun, and nothing here is promised to anybody. (The owner, 2026-12-25, BRIEF.md 5.163: what is begun is
finished, and nothing new is begun because there is room for it.) Whoever takes one up writes so here first.

**How a fight feels** (what is left of the list of ADDENDUM-268, 23 December)
- What is taken goes home: the chosen card lifts, the others drop, it crosses the turning page and lands in the deck; only then does the number move. Mothlight's `taken.ts` is the smallest copy of it.
- One measure for how heavy a blow is, the share of his health it takes, sets its number, the pause and the jolt in every game.
- A blow held in part: first what Block held, with its shield and its sound, then what got through.
- A page left alone: one clock for the small things that move and sound on a page nobody touches.
- The two ends of a fight: the last blow ends the music, the hand sinks, the page comes after a second and a half; the blow that ends us fells us, and nothing moves for a moment.
- What flies: a flash, a thing that crosses, the number as it lands. Who goes home goes behind the others, and darker.
- The energy says beforehand what the card in the hand will cost.

**Pages**
- The shell's offered cards beside the open map (`ui/Offered.tsx`) as plain props, for a game with a client of its own (Harrow has its own now).
- A lesson of the shell's own that waits for the deal, with the seven points of Pelagic's lead (ADDENDUM-258).
- A picture of the opening story that acts stands still on the page before the script, and stays so until he goes on (Moult; `src/app/early.ts` `liesAs`). Last Train's painting only lives, so the script takes it over at once and moves it from where it stood (`games/last-train/client/alive.tsx`); one that acts would have to begin from its place at rest.

**The hand in the player's own order, where a game draws its hand itself** (the owner, 2026-12-25, BRIEF.md 5.182; who is seen where, over a draw, UNDO and a reload, is `src/ui/hand/order.ts`)
- Everybody Back In: two of its rules read the order (Sticky Note keeps the leftmost card, SCP-106 stands behind the first and goes on along the hand). Those would have to mean a card by something else than its place first; then `inSlot` in `client/fight.tsx`, from which the desk's row, the phone's tabs and the keys take their cards, is sorted by `useOwnOrder`, and a card let go over the row goes to the place it is over.
- Only Skating: two of its rules read the order as well (Lost Property eats the last card of her hand, and the last boss hits her with her hand from the left), so the same first; then the list `handRowOf` lays (`client/hand-row.ts`) is sorted, and a card let go over its row stays there and does not fly back.
- Delve!: no rule reads it. Its row and its tabs are laid from a list of the cards and the blocks each takes (`keptHand` in `client/hand.tsx`, `client/phone/hand.tsx`): that list is sorted, and a card let go over the row, and not over the course, goes to the place it is over.
- PONDEROUS: no rule reads it. Its page is a script in a window of its own: it would carry over `goneOn`, `movedTo` and `laidAs`, the lifts that stand by their number (`play/grid/board/hand.js`) would change places, and `client/kept.ts` would keep the order.

**The wiki**
- A page for each act: whom one may meet there, which events, how many stops, what comes after it, its bosses behind a press.

**The first seconds**
- The first fight made ready while the title stands. `store.fightsNext()` yields nothing on the title; it could yield the fight TUTORIAL opens with, or the next run's first where no story is told (its seed would have to be drawn before the press). Tried by Only Skating's lead on a rented machine without a graphics card (ADDENDUM-735): TUTORIAL 2.9 to 0.5 s, HARD without a story 0.85 to 0.13 s. It wants the title's picture drawn on the canvas the stages share (`cinema/easel.ts`), or there are two: 221 MB in place of 153.
- The first map of a player with a profile stops the page after HARD while the browser makes its painting programs: 57 to 61 for one picture, where a newcomer's first map takes 24, a first rest 21 and a first reward 13 (Only Skating's lead, on a machine without a graphics card; ADDENDUM-741). The page that comes would have to be painted ahead behind the one that stands, as `src/app/Under.tsx` does under a story. Chrome keeps such programs on the disk, so a second visit should be spared it; nobody has measured that.
- Upright strips under a story (`src/app/Under.tsx`, `paintedFrom: "left"`) that ask for fewer painting programs at once: after HARD in Only Skating the shell's come to 7 to 9 for one picture, its own to 5, and it takes the shell's when they come to 6 (its lead, ADDENDUM-764; without the layer the page has to itself they came to 11).
- A title's stills at 560 px wide in place of 200: 10 KB more, and sharper for the first moment (Moult's lead, ADDENDUM-644).

**Code that can go**
- The new-run page a game could draw itself (`Views.newRun`): no game has one any more. It is `askedNow` and `askedName` in `src/app/early.ts`, `newRunOf` in `early-draw.tsx`, `ASKED` in `node/early.ts`, and what the store, `App.tsx` and `starts.ts` have for it.
