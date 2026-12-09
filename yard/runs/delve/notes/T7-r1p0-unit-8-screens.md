# T7 r1 p0: unit-8-screens (notes)

- Read worker.md, the brief, the architect's report (screens unit), late notes LN1 to LN35 (no rows past LN35).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics, on 1158de378.
- My paths: yard/games/delve/art/screens.ts, art-runs/yard-delve/final/print/screens/**.
- Plan: tool serves packages/shell/dist/delve, opens frames by compose:<name> (or --tag for the proof), shoots at
  every SIZE_GRID size, writes masks from stage probe boxes + each figure picture's alpha (picture URLs from a
  ?nowebgl page's img[data-figure]), then runs artCheck parts screens+outline on the folder and prints it.
- The proof writes to scratch (template build has no compose: tags), not into final/print/screens.
- Wrote yard/games/delve/art/screens.ts. Typecheck clean with a scratch tsconfig (scratchpad/tsc/tsconfig.json: the
  base config, lib dom, types node); no project tsconfig includes games/delve/art/ (games/delve/tsconfig.json is
  gameplay's and leaves art/ out).
- Proof 1 (template build, frames fight-2 and fight-3, five sizes, into scratchpad/proof/screens): 10 screens, masks
  line up with the stand-ins at 1440x900 and at 1024x768 (overlays checked by eye). Art check printed; FAIL on hues
  (template skin 2.3 to 2.6 against 3.83), as expected for the template.
- Mask on real pictures (char.player.idle, char.risen_stone.idle, served same-origin): IoU 0.978 against a PIL
  reference of the alpha cut and scaled into the same boxes.
- Proof 2 (fight-2 and ending): stale fight-3 screens removed by the record; ending (no stage) gets an all-black mask.
- Page problems in the proof are the template's ("no glyph rise"), not the tool's.
- Late notes re-read: LN1 to LN35, nothing new.
- Fallback page no longer calls settled (it waited 5 s a fight for a WebGL stage). Proof 3: fight-3 at two sizes in 2.2 s.
- Report written: run/results/T7/r1/p0/unit-8-screens.md (draft answers for T3-course-screen and -r2 for the
  integrator; tsconfig proposal for games/delve/art/).
- Late notes re-read before finishing: LN1 to LN35, nothing new.
