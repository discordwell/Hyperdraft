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
