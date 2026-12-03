# art-pulp-look-chars-1 notes (2026-12-03)

Task: judge character poses (no generating, no prompt changes). Verdicts -> art-runs/yard-noir/qa/B/chars-1.json

Share (char ids sorted; detective + first half of the other 15, rounded up to 8 whole characters):
augie (8 poses), big_sal, butler, chorister, goon, jungle_buzzard, mack, mugger, nightbird (3 poses each) = 32 images.

## Judged keys
(the rest has 15 ids, so its middle one, nightbird, is taken here too: better judged twice than missed)

Method: each sheet raw/B/sheet.<id>.png opened first; each character's mattes laid side by side on light grey
(large) and at 400 px on the bands it stands on (scratchpad qa-chars-1/compose_chars.py, written only to the
scratchpad); one look per character, poses judged together. Detective coat measured per pose (hue 26.7-27.9,
S 0.66-0.71, as the approved sheet's #B6763D at hue 28.4). Canvas margins: no sprite touches its canvas edge.
Gates from generated.json: edge_px 1 on all 32; components 1 on 31, butler/attack 2 (a falling sheet of paper).

## Judged keys (all 32 done; verdicts in art-runs/yard-noir/qa/B/chars-1.json)
- augie: idle pass, boot pass, lens pass, lips pass, key pass, book pass, drink REJECT (tape on the right hand,
  flask in the left), hurt pass
- big_sal: idle pass, attack pass, hit pass
- butler: idle pass, attack pass (components 2 is a paper falling from the tray, part of the action), hit pass
- chorister: idle pass, attack REJECT (hymnal low at the hip, reads as lowering a book, not a club), hit pass
- goon: idle pass, attack pass, hit pass
- jungle_buzzard: idle pass, attack pass, hit pass
- mack: idle pass, attack pass, hit pass
- mugger: idle pass, attack REJECT (pipe overhead at the top of a wind-up: near the idle's silhouette), hit pass
- nightbird: idle pass, attack pass, hit pass
Mix-up pair named: mugger idle vs mugger attack; the attack (weaker, off its prompt) rejected.
Not moved to rejected/B: this step only judges (siblings are judging in parallel and log.md is shared); the
stage that regenerates moves the three raws and writes their log lines. Result: 29 pass, 3 reject.
