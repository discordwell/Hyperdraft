# T6 r3 p0 confirm: the referee's gate findings, read again

Stage T6 (style) of `only-skating`, round 3, 2026-12-19. I am the second reader. I fixed nothing and add no finding.
Paths are from the graphics lane's root unless they start with `run/`.

**In one line.** Four of the referee's five gate findings are mended. The fifth, finding 3, is mended for the dome,
but its last sentence is not: Act 2's low sky is still rose where the story lights it white. That sentence goes back
open.

## What I opened and ran

- The referee's result (its five `of: "gate"` findings) and `run/results/T6/r3/p0/fixer.md`.
- `pnpm yard check --stage T6 --game only-skating`, in the lane: `art.hue-spread` pass (58), `art.public-paths`
  pass (200), `art.vibrancy-and-busyness` pass (62).
- `yard/games/only-skating/client/test/vigil.test.tsx`: 11 of 11 pass.
- `python3 art-runs/yard-only-skating/style/vigil/keep.py --check`: exit 0. The finals, screens and scenes match the
  renders.
- By eye: Scuff in five poses and close up, Velvet standing and seated, screens 2, 3 and 5, the wagon scene,
  `final/vigil/bg.dome.pool`, and the Greedygut and Cook figures close up.
- The top quarter of each act's background, measured with the art check's colour method (the method the dome test
  uses). Of the pixels with C* 12 or more: `bg.dome.pool` is 0% rose and magenta, 19% azure and 81% blue, L* 19;
  `bg.front.trench` is 72.5% rose and 22.8% magenta, L* 25.

## The findings, one by one

| # | Referee's finding (worst) | Verdict | Where, and the test that holds it |
|---|---|---|---|
| 1 | The packet draws Scuff as a child, and the owner's secret ending has her kiss Velvet (3) | Mended | The packet's cast row and prompt line, and `yard/games/only-skating/art/tables.ts`, say "a small, slight young woman in her twenties". No child word is left in the packet, the tables, the look's code or `style/poses.json`. On screen her head is smaller and her jaw longer, and she reads as grown. Tests: "writes Scuff as a grown woman wherever the look describes her, never a child" and "builds Scuff with a grown head for her height". Before the fix her head-to-height ratio was 0.01122, over Velvet's 0.01062 (fixer's scratch), so the second test failed at the base |
| 2 | The Attendants' want and the Hands kind are one drawing (2) | Mended | `client/skin/ui.ts`: both `attendant` rows now want `keepOff`, a plate on a post. Screen 3 shows a sword and the plate over each Attendant, and the open hand appears only in the line and on Melon. Test: "gives each foe's want and intent a symbol that is no kind of trick's (LN617)". It also checks that no two symbols share a drawing |
| 3 | Act 3's dome is not the story's (2) | Mended for the dome. **Not mended** for its last sentence | Dome: `client/skin/sky.ts` paints one flat cold blue between every rib. The panels are whole, with no war sky, rose, fresco or aperture, and the dome is dim (L* 19). Test: "keeps the war sky out of the dome". It failed at 43.5% rose and magenta before the finals were made again (fixer's scratch). **Act 2**: the finding ends "Act 2's low sky is also rose where the story lights it white". The story's Act 2 row says "A low sky lit white by flares and the far guns". Screen 2 and `bg.front.trench` still have a rose and magenta sky with white flares, 95% rose and magenta in the top quarter. The fixer's report does not name this part, and no test holds it |
| 4 | Velvet does not read as a woman (2) | Mended | Seen in `char.villain.idle`, `char.villain.sit`, screen 5 and the wagon scene. She has a finer face, a fuller mouth, a short crop, narrower shoulders, a coat fitted at the waist and a hand on her hip, in the same black velvet coat, and she reads as a woman at a glance. The words are held by the test "writes Velvet as a woman wherever the look describes her (LN614, LN620, LN622)". No test holds the picture, which I checked by eye |
| 5 | The packet misquotes belongs row xenos-13, and the brute has a maroon strip (1) | Mended | The packet's "Belongs to one work" table now quotes xenos-13's look word for word. It splits what the figure takes (the cues the row's `instead` gives the trope, and green from LN269) from what it leaves off. Close up, the Greedygut's and Cook's shoulder plates are plain grey iron, with no strip. Test: "quotes every belongs row it cites in that row's own words". The strip is checked by eye only |

## Open

1. Referee finding 3, the part not mended: Act 2's low sky is rose where the story lights it white (worst 2). It is
   returned in `open` for a look round.

## Done

- Read the referee's five gate findings and the fixer's report, and checked each against the lane as it now stands.
- Ran the gate, the look's tests and the finals' currency check again: all pass.
- Four findings are mended. One finding is mended except its last sentence, which goes back open.

## Late notes

I read the file at the start, at each append to my notes, and before this report: 200 rows, LN257 to LN628, with no
row added while I worked. The result lists each one.
