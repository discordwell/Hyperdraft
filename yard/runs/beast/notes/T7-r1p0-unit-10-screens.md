# T7 r1 p0: unit-10-screens (the screens unit)

Lane: `yard-trunk-lanes/graphics`. Scratch: `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-10-screens`.

Paths: `games/beast/art/screens.ts`, `games/beast/art/tsconfig.json`, `art-runs/yard-beast/final/gloss/screens/**`,
`art-runs/yard-beast/final/gloss/scenes/**`, `docs/yard/beast/style/references.json`.

## Log

- Read worker.md, the brief, the architect's report, late notes LN6 to LN44.
- Plan: delve's tool made beast's, plus `scene:<name>` frames into `final/gloss/scenes/`; DOM types in the art
  tsconfig; a proof on the template's build into scratch; LN29 and LN34 records.
- Wrote `games/beast/art/screens.ts` (delve's, plus scenes: `scene:<name>` frames to `scenes/`, numeric `scene:<n>`
  left to the template; `--out` holds `screens/` and `scenes/`; `--scene` composes a proof's frames as scenes) and the
  art tsconfig's DOM types. `tsc -p games/beast/art` clean.
- `--list` on the template build: 108 frames, 0 compose:, 0 scene: (the template's `scene:0`/`scene:1` excluded).
- Proof a (`--tag page:fight --limit 1`): picks `intro` (the intro over the fight page); 5 screens, exit 0. Its
  outline reads 0.0 because the stage's figures stand under the intro: a covered stage is no screen to compose.
- LN29 recorded: picked.screens 18 files, floor 28.1% (the record reads the 2 scenes beside as screens too: harness
  defect, harmless here; ask filed). LN34 recorded: accepted.scenes carried (22.2% to 27.8%), picked.scenes 4.48 hues.
- Late notes re-read: LN6 to LN44, no new rows.
- Proof b (`--id fight-3`): 5 screens, 4 figures each; the mask overlays the stand-ins exactly. Proof c (`--tag intro
  --scene`): 15 scenes read against the LN34 lines. Default run on the template build: no frames, exit 1, nothing
  written to final/gloss. `jobs-probe.ts` passes. No browser left running.
- Ask T7-style-screens-scenes filed. Report written: `run/results/T7/r1/p0/unit-10-screens.md`.
- Late notes re-read before finishing: LN6 to LN44, no new rows.
