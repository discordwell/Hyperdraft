# notes-letters (lane letters: every word is easy to read)
- Worktree ~/wt/letters, branch pelagic/letters. Page 5901, camera 5902 on worker 1. My tools: ~/play/letters (go.sh faces.ts measures all faces in the hand; letters.sh runs client/test/letters.browser.ts on a worker; land.sh merges, typechecks, pushes; fix.py puts new texts in the pool and the test's comments).
- 12:28 landed 46cdab84ae: 168 card texts shorter (2500 letters), read by two fresh readers (said.md in /tmp/letters-read, /tmp/letters-read2), each doubtful line compared with its rule and written again.
- 12:43 landed ec17ca9bf5: client/letters.ts (the shell's small tokens 16 on a desk, underlined words in lower case), board/measure.ts letter() at least 16 on a desk, cost on a card, UNDO's name, Gang page, one pair of each kind in both practices, keepsakes' longest sentences shorter.
- Measured at onehand's sizes (onehand, 12:36): seven cards: all 348 faces at 16, 35 with a thin strip of picture.
- Open: hand size (onehand lands table.tsx), phone list, the boss's rule box is five lines tall at 16 px (its words are in own.ts, value holds that file).
- 13:09 landed 68f1da387b: a follower's numbers stand at its card's top on a desk, at its foot on a phone. Whole desk run of letters.browser: 31 pages, 0 under 16 (~/play/letters/pages-3.txt).
- 13:39 landed 8a3f3fe14d: no name under its card's numbers (lead's film, Wreckfish). Cause: client/hand.tsx Names kept 12 px at the title's end whatever stood there. The check is client/test/faces.browser.ts (~/play/letters/facesb.sh runs it on a worker; CSS=" " for the worker's own wide font, else Arial-like). Bone Worm says when it eats.
- For yardkit: Brief.tsx's fit key leaves out `upgraded` (a face practised in place keeps the plain one's size); Card.tsx paddingLeft 3 of a practised card without a cost is wanted for a title on its own row too.
- 14:04 landed 9df25258c0: prices clear of numbers and names on desk (1 to 12) and phone (1 to 9); checks faces.browser and letters.browser (31 pages) clean on it; cards.browser --card nip 8 of 8 by mouse and by touch. Left: phone at 10 to 12 cards, prices 5 px on the numbers. Server 5901 and camera 5902 stopped.

## 15:32 and 15:43 (names, bold words; landed 543cda1a6d and 58d3de61c0)
- Phone hand: every one of 322 faces has its name at 7 and 8 (closer letters for the shell's last two steps). Bold only what has to be learned: content/everyday.ts, one list for the cards and for offer's tooltips.
- Four small cards to choose from in a fight (Fishing Float, Feather Star): whole names, 14 px, on a row under the cost. Check: faces.browser --look.

## 16:00 The typeface: ARIMA
- Looked at 20 of Google Fonts' open ones on our plate and our card (out/spec-0.jpg). Fell out: Bellota, Delius, Philosopher (thin at 16 px on dark); Rosario, Capriola, Winky, Lemonada (figures hang under the line); Grandstander, Madimi, Salsa (a comic's, a toy's); Sansita, Averia Sans Libre, Marmelad (one weight); Fraunces, Kurale, Livvic.
- Four in the game on the same five pictures: stills/letters-four-faces.jpg, whole pages sheet/face-*.jpg.
  - Arima: a pen, its strokes swell softly as the ink line does and as the title's letters do; the k, y and f are alive, nothing is a joke. All weights in one file, so the weight on dark can differ from the one on paper. Weak: figures of ten widths, thin joins in 8 and 3, a curly arrow, high in its line.
  - Amaranth: reads as well, two weights only, stiffer, an italic stood upright; nothing of the ink line in it.
  - Overlock: round and clear, thin on dark; could be anybody's.
  - Laila: serifs and wide: names go to two lines and The Shoal Turns had none on a phone.
- What is ours in the cut (client/fonts/cut.py): one eleventh larger (small letters as high as DejaVu's, a line as wide as San Francisco's), stands in the middle of its line, all ten figures one width and heavier than the face's heaviest, plain arrow, cross and three bars, a larger ≤, a steeper stroke in 2/4.
- Two families by name, one face: "Pelagic" (dark plates, names, all numbers; words 630, figures always the heavy ones) and "Pelagic Paper" (a card's rules, 540). Bold (700) is one file for both. Three files, 29 KB.
- 16:36 LANDED 3e0437f2a8. Where: client/faces.ts (families, weights, loading), skin/type.ts (names of the families, for canvas, SVG, wiki), client/fonts/ (files, cut.py, signs.txt, Arima-OFL.txt), client/test/fonts.test.tsx (every sign of the game's and the shell's sources is in signs.txt; under 45 KB; licence there).
- Playwright's page.screenshot waits for the fonts: it never shows a word that is missing. Take CDP's Page.captureScreenshot for that.
- 16:48 LANDED 0af5708ec4 (a phone's hand of nine and more: smaller marks, steeper stroke; the check leaves out half a pixel) and 17:06 LANDED f4f87623a7: in Arima's heavier weights the three dots of "…" lie on each other (seen in the wiki's search box); cut.py draws them from the full stop. I looked at all 113 signs in all three files after it: no other sign has that fault. Whoever takes a new sign in: look at it drawn, the test only knows whether it is there.
- 17:53 LANDED 4108038d8d: the wiki's cards balance their lines (wiki/look.ts, sheet). Still: stills/letters-arima-wiki.jpg.
