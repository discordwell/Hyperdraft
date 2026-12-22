# Screen, lane 5: between fights and words (branch pelagic/scr-between, ~/wt/scr-between)

Landed on pelagic/screen: c399179c6 (marks), cdd69c2bb (the page in two parts, the guide, the join of 0a2452e4b).

## How it stands
- The page is in two parts. First script: the title, the pages between fights, the slope. `client/deep.ts`, read by
  `client/later.tsx`: the fight, its stage, the figures, every picture. Nothing outside deep.ts's own files may import
  three, skin/ figures or board/. Shell: `ArtTable.part`, `Theatre.part`, `stagePart`.
- The guide: `client/guide.tsx` (`tutorial`): source, follower, strike, guard, eat, ink. Its order is strict in the
  shell, so each step yields by round number. Ink's step waits for `[data-drop="maren"]` (hand).
- Frames of the new rules in facts.tsx: fight-stones, -ink, -act, -rise, -full, -dark, -crowd.
- No clean-out where `FenceView.noRemoval` is set.
- The title says the first sentence of the manifest's hook alone (the owner, LN2064d); the shelf shows it whole.

## Scripts (in /tmp, not in the tree)
line.mjs (the weight), first.mjs (a new player's first fight), frames.mjs (pages by id), cards.mjs (every card's face).

## Since cdd69c2bb
- 61ccc8090: the pages between fights fill a wide desk (stops.tsx `facesFor`, `isWide`, `Water`), who is met at an
  Unknown (`MET`), a mark for Practise. e2ed9df43: the figures out of the first script again (316 KB packed), held by
  packages/shell/test/first-script.test.ts.
- The guide: source, follower (one with no `data-shade`), strike, guard, ink, eat (once food lies there).
- Tests of my pages are green; red on the worker at 61ccc8090: after, deck-look, fight, water (lanes 1 to 3).

## After e2ed9df43
- f0f51798c (merged by the lead in 3e13d62f6): the guide is source, a follower she can pay for, strike, guard, ink at Maren, eat once food lies there. Seen at 1728x934 and 844x390.
- The Ghost Net has its net (stops.tsx `GhostNet`), asked by the lead at 13:41.
- faf9722d8 = pelagic/screen: run.test looks at the first runs until every kind of stop is met (the eased hunts moved the won run past its Unknown). Whole client suite on the worker at da4a68b15: red in after, water (3), turn, rehearse, promised, aim (reading is mending the numbers' tests); frame-claims only by its time, green alone. A fight by mouse at faf9722d8: 0 faults.
- Live server stopped. The lane's list stands.
