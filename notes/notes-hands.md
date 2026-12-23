# hands (lane): notes. Worktree ~/wt/hands, branch pelagic/hands, page 5358, lab ~/play/hands

## Before, measured on b5f046afa5 (h0-*.jpg)
The hand, 1728x934 / 1440x900:
- M1 raised above the row: 5 to 10 cards at 1728 and 5 to 8 at 1440 rise 0 px, grow 0 px, neighbours pushed 0 px. FAILS. 12 at 1728 and 10 at 1440: the look (232x318) stands in place and covers about half of both neighbours, names included. FAILS.
- M3 evenly: 5: 195 wide, clear. 8: 163. 10: 141 wide, step 133 (8 px over each other, last letters of words lost). 12: 118 wide, step 111, narrow faces. 1440: 8: 140/132; 10: 113/106 narrow, no words.
- M4 cut words: names cut at 12 ("STIR THE SIL"), last letters at 10.
- the tooltip (345 wide) stands over the row and the question line.
Lists: PRACTISE shows figures with names, no words (M7 fails); pair on top (M8 holds). "Who stays home?" words only when pointed at. Shop: nothing can be put back.

## Decided
- client/slab.tsx: a flat pale stone carries a card (animal, cost, name xn, numbers, all words at 16 px, change marked). PRACTISE: pair fixed left, slabs scroll right. Same slab for the Unknown's give/out lists and offered to pages.
- Shop: buyCard/buyRelic undoable until practise/leaving; pressed again where it hung = put back.
- The hand waits for yardkit's shell work on origin/yard-trunk (looked 17:01: not there).

## Log
- 17:22 built, on pelagic/hands: client/slab.tsx; yard.tsx (pair fixed at the left, stones at the right, two columns, a phone one; the same page for an Unknown's "give up"/"leave out"); stays.tsx (who came + "instead of", each with its words, card in a fixed place); shop: shelf.ts, PgObs.shopped, `Hung` in stops.tsx.
- PRACTISE measured 1728: 24 kinds, stones 400 to 427 wide, 100 to 130 high, words 16 px, 11 seen at once, no word cut; pair 262x366 at x 88. 1440: stones 322 wide.
- pages does THE GANG and the piles itself (board 17:13), with words on the paper beside each kind.
- row.ts (pure functions) is on pelagic/screen since c5b5b9d4bb; the shared Hand on it comes later.
- lab: ~/play/hands/all.ts <tag> [rest,unknown,stays,shop] [sizes]; saves unknown.json, rest-late, shop-late.

## After (landed 4a48f1d35d on pelagic/screen, 18:10)
- M7 PRACTISE: 1728: 31 cards in 24 kinds, stones 418 wide, 110 to 133 high, words 16 px, 0 cut, two columns, slides. 1440: stones 322. 844: 413 wide, words 15 px, 0 cut. Unknown's lists the same page, 0 cut at three sizes.
- M8: the pair 262x366 at x 88, 30 px clear of the stones; over none.
- Who stays home: "[who came] instead of", 256 wide each at 1728, words 16 px beside, 0 cut (phone 170 wide, 12 px).
- Shop: 600, buy card 525, buy keepsake 275, put card back 350; keepsake stays, card on its shelf again. Same at 1728, 1440, 844.
- audio tests 64 passed, typecheck 79 projects clean.
- NEXT: node back.ts (reward card back, ctrl z, reload) through film.sh with SCRIPT=back.ts; then the hand when the shared Hand is on yard-trunk.

## Since 18:53
- 18:53 aedc539086: UNDO arrow and catch sign where a bought thing hung. 20:06 54707305cb: the hand rises out of the sand. 20:22 543a818234: one card raised, not two, after the trunk's merge; the box stands on the row's edge.
- Then her hand rests on the yard's shared Hand (150750bd08): ours are ground.tsx `Sand` (hole and heap, CSS on `[data-aside]`), raised.tsx (how a raised card is drawn, what its box keeps clear of). 230 lines fewer.
- Measured on it: 1728: 5 cards 195 wide, raised 245x342; 8: 152; 10: 122 with whole words, raised 200x342; 12: 100, raised 198x342. Neighbours go 6 to 78 px aside, 0 of a cost, a name or a word hidden, 0 cut, every card in order there and back. 1440: 5: 188, raised 236x330; 12: 75, raised 197x330.
- Stale box found by explains.browser: marked words of a card in the row are drawn anew as it is raised; the browser tells of no leaving a node that is gone; Tips keeps the card in `hovered` and opens its box over another later. Here: `ROW_WORDS` (raised.tsx) takes the row's words out of the pointer's way. Shell need.
- The box measured while the raised card still grows (frames late, load 17) lies 1 to 17 px off. On a page in time it does not happen (box.ts). Shell need.
- Sockets over her cup: pool.tsx `Socket`, `laysLine`; told.ts carries `lays`; mana.ts `laysNow`, `laysEach`. Test in fight.test.tsx "the empty places over her cup".
- Checks: raised.browser (0 faults at 5, 8, 10, 12, both sizes), explains.browser --n 5, 8, 10, --phone.

## 22:36, landing eed6725896
- Message D done: `heldOver` (hand.tsx) small over DROP.stage where `hasPlaces`; test in aim.test "is held as small between them as over one". Phone's small card 64x84.
- Numbers past 18 cards: over the name (68 px) or at the foot (20 px, no name).
- raised.test called `answering` with the old `{y, by}`; it is `{line, by}` since the trunk of 22:00. Mended.
- Lab: ~/play/hands/held.ts, finger.ts, quick.ts (cookies-a.json).
- Hand sizes with three cards a turn: Act 1 mean 4.5, most 7; Act 2 mean 4.5, most 10; Act 3 mean 6.6, nine or more in 14% of turns, one deck 19 to 25.
- A run saved in the shop and reopened by CONTINUE: both purchases can still be put back.
- Left: faces.browser (1 to 12, 16, 18, 25) and explains.browser --phone --n 8 run last, see the end of this file.

## 23:13, landings 3653f9724f and 24c1af2650
- faces.browser found the new plus of a price on the numbers. Desk: `FOOT` = 100 (from 12 cards the numbers stand over the name), `CORNERS` gone. Phone: TWO_COLOURS 66, TWO_SMALL 58, LONG_NAMES 53.
- faces.browser desk 1 to 12, 16, 18, 25: 0; phone 1 to 12: 0. explains.browser --phone --n 8: 168 cards on none.
- Servers 5358 and 5359 stopped, ~/wt/hands-film removed.
