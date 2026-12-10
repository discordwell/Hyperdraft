# Harness unit HK-B (the built art route): progress notes

Goal: a second art route beside painting, for any game whose style says
"built": voxel models as data in the game's art folder, one command renders
every final, the output is what the painted route gives the rest of the
harness. Worktree yard-hk-b.

## Log

- 2026-12-09: started. Read worker.md, poteto-mode. Prototypes already
  committed in full (126 files). Their reports are notes.md (the session
  refused report.md). Judges: M (raster) first in all three rankings.
- Route chosen: M (raster). Judges' points M 3+3+3 firsts; best upkeep too (Node
  alone, no Blender, no browser, byte-identical, 4.9 s from nothing). Blender
  runs headless only through an APFS clone without the quarantine flag
  (`$TMPDIR/yard-blender/Blender.app/.../Blender -b --factory-startup
  --version`, 0 s, exit 0, checked 2026-12-09 under `perl -e 'alarm 90'`).
- Built route: yard/tools/art/built/ (model.ts, render.ts, png.ts, image.ts,
  look.ts scenes, build.ts the command `pnpm art:build`, record.ts). It renders
  raw + matte into the art run's raw/<style> and hands them to makeFinals
  (finals.ts got two optional overrides: heights and feet). Stamps in
  raw/<style>/built.json: only what changed renders. Finals get built.json.
- Example style yard/tools/art/built/example: the raster prototype's five
  subjects with the judges' grafts (miner idle/attack/hit acting, slung pick in
  the walk; beast lunge flat and a hit; boss glow seams, three-tick mouth, a
  slam that lands, a hit; glowing six-block row on the ground).
- Art check built part (check/built.ts, built.py, rules.ts `built`): baseline
  from the model, pose-vs-idle from the finals, recolour twins from the finals.
  It caught the prototype's own miner floating 117 px on its pick (a real
  defect: regression plant art.built-off-baseline). Harness check art.built
  (G1, G3, F1) + three plants; 11 tests pass (68 s).
- Catalog: a built style writes no image jobs and says how it is rendered;
  art-topup renders a built style. Committed 65eca4860.
- Stage texts T6 (draft, judge, referee, synthesis), G1, G3, T7 and the art
  duties (pilot, batch, redo, art-looker) name the built route; LN9's "build
  none from boxes" withdrawn from T6.draft and T6.referee (5.25); a fifth art
  looker lens "own". Briefs suite 74 pass. Committed 490a89b06.
- Art check on the prototypes' pictures (named as the catalog names them, the
  first game's references): hue reads the palette (K 0.1%, M 4.2%, R 4.1%,
  example 3.8% red+orange, all azure-led); vibrancy reads (K strong colour
  20.1% under the floor, R chroma 14.9 under the band); busyness reads the
  ground's figure band (K 1.0%, M 2.9%, R 2.0%, example 5.0% against the first
  game's 6.6%) but block edges are regular, so its line must be a built screen
  the owner accepts; consistency without a manifest reads nothing a render can
  get wrong, and with one its baseline always holds (the finals stand the
  lowest pixel there), so the built part reads the feet from the model;
  likeness found a face only in M's miner (skin blocks), none in K or R, none
  in any beast or boss: it means nothing for built figures, and the built part's
  silhouette-and-colour-layout pairs replace it (recolour 1.0/0.85-0.96 against
  built-apart at most 0.68/0.07).
- Proof (scratch repository from `git archive` of this branch, its own git and
  a stand-in lanes config, so nothing of the shared repository was touched):
  `yard new` made `cubeproof`; the example's models went into its
  `art/built/cubes/` (the prowler as the scaffold's enemy, the boss stated at
  1.75 of the hero); `pnpm art:build` rendered 15 from nothing in 26 s, then 4
  changed scenes with 15 unchanged; the art check passed its built part and,
  against the first game's references, every colour part; `yard check --check
  art.built` passed (26 examined); the template client, wired to the finals,
  built and photographed a fight at 1440x900 and 1024x768
  (yard/notes/hk-b-proof). Committed b9ec2c3a3 with the pictures in LFS.
- Two defects found by the first `pnpm game` at 2 workers: the example's
  figure was named `beast`, a live game's id, which the live-games lint fails
  (renamed prowler); and a figure renamed or removed left its old pictures in
  the raw folder, the finals and the record, so the check looked for a model
  that no longer exists (the raw folder now converges on the models; a
  regression test fails with the fix taken out).
- The trunk has not moved since the branch (fetch: 0 commits). Trial merges
  with yard-hj and yard-hj-b (git merge-tree) are clean; yard-hi-a and
  yard-hi-b have nothing past the trunk.
- Finish (2026-12-09 23:25 local): tsc clean (tools/art, tools/art/check,
  harness); art tools' tests 69 pass; art check's 58 pass, 12 skip (on the
  first game's pictures 67 pass, the same 3 fail as at the trunk on that art
  run); briefs 74 pass; `pnpm game --game four-dollars --workers 2` 38 of 38
  (after `git lfs pull` of the three review pictures the screens test reads);
  the first game's `yard art check` prints the same 36 lines at the trunk and
  here. Report: yard/notes/harness-HK-b.md (7d1a4530a). Trunk unmoved.
