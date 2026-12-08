# Style B pulp top-up 5: the motion's in-between paintings (recover, contact, defeat)

Run: 2026-12-07 (evening, local). Goal: the owner, BRIEF 5.16 (2026-12-07): "I'd like better animations for the detective
game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little
bit more alive, and the same for attacking." The stage's motion (yard-anim) still cuts between paintings that are far
apart: the motion look's defect 7 (yard-anim notes/motion-look.md) measured a cut from hurt back to rest moving
Augie's head 30 px, and a Mugger's attack to idle 80 px, in one frame; motion-design.md §4.12 lists the paintings that
remove the cut. This run paints what is still missing from that list: a recover pose (halfway from the hurt pose back
to rest) for Augie, the Mugger, the Goon and the Pickpocket; a contact frame for every enemy whose attack painting
shows the weapon raised and has none yet; a fall (defeat) for each heavy that still drains in its hit painting (the
Bouncer, the Picket Captain, Gus, Penhallow, the Sandhog).

Method: art top-up 4's (notes/art-topup-4.notes.md). Paths owned: yard/tools/art/**, art-runs/yard-noir/** except
final/B-frozen-*, final/B-standin and review/, this file. Image calls: codex_image.py batch -j 3, one batch at a time on
the machine (pgrep before each). No client code changes.

## Plan
1. Baseline tests. Look at every attack painting in final/B; list which show the weapon raised.
2. Tool: skins.ts EXTRA_POSES (recover for the three Act 1 regulars, the contacts, the five falls), jobs.ts AUGIE_POSE
   and rows.ts EXTRA_AUGIE_POSES (Augie's recover); a catalog test for the new rows.
3. `pnpm art:catalog B`; jobs.json differs from the run before only by the new keys.
4. Batches; looks alone, over the idle, in place at game size; redo with reasons (at most three tries).
5. Matte gate, finals, drawn scale, hue, tests, the trunk's art check, contact sheets (contact/topup-5/), qa verdicts,
   generated.json, commit.

## Progress
- Baseline: art tests 98/98 (`pnpm exec vitest run --config tools/art/vitest.config.ts`).
