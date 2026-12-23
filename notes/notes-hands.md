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
