# T7 r1 p0 integrator: notes

- 2026-12-15 start. Late notes read: 56 rows, LN209 to LN387. Lane `yard/last-train/T7` at e063f71d3, every unit's
  work uncommitted. Read the architect's report and the five units' reports.
- Plan: a checkpoint per unit (architect's import, story, look, fight, pages, frames), then tsc and the client's
  tests, `pnpm gfx`, `pnpm gfx:input`, `art/screens.ts`, the gate, the cold read, the handoff and the stage sample.
- Checkpoints, one per unit: architect import bbf2ee628 (76 files), story cb546c6b5 (amends synthesis.md), look
  a9f7b77b4 (shrinks the two retired scripts), fight 49f6169b2, pages 39f0b90d5, frames 17a698ce8. Research words
  9e8fb33ca: look.md, research.md 5.1's caption and test_research.py's docstring name refs.py (LN357), amends each.
- tsc clean on client, client/test, art and the game. Client suite: 206 pass, 5 skip. Game suite: 393 pass.
  `art/sizes.ts --check` clean.
- Art handoff written to run/: 211 keys, 189 with a final, 22 with nothing, 0 finals no key names; since the
  architect's: 55 added, 0 dropped, 40 reworded.
- No Theatre commit is named in the stage note: the renderer slot stays open.
- Late notes re-read: 56 rows, unchanged.
- `pnpm gfx` green on the units' join (93 frames, 109 pictures, 0 failing; facts 26 of 26 plants). The resize sweep
  passed. `pnpm gfx:input` failed 9: start.spec x4 and wide-card.spec (the open harness asks T7-early-hero-entry,
  T7-early-chip-text), and 4 new:
  - drag.spec (a double click on a held card: revision +2) and hand.spec x2 (a second touch played the card): a hand
    card with one play was an action button a press played. The owner's deliberate drops (Codex's join, the template's
    fd5b9463e) say no press or touch alone plays a card. Fixed: keyboardOnly, every play a drag (onto its foe, or onto
    the stage's aim, a new `data-aim="stage"` box at the stage's left over the band), a no-target card played wherever
    the stage takes it, tooltips say "Drag it up to play it." Tests: fight.test "plays every card by a drop", the
    layout walk's aim check, lay-taught's words; each fails without its fix.
  - stage-contract.spec: frame 0 of the first replay differs from the second, in the energy gauge's dial only, DOM the
    same. Probed: run 1 differs, runs 2 and 3 match (partial repaint of the dial when the needle's line was drawn
    again). Fixed: the needle drawn once in its own layer, turned by a CSS rotation; probe: runs 1 to 3 match.
  - Checkpoint "integrator input" for both.
- Late notes re-read: 56 rows, unchanged.
- Stage sample written again to run/results/T7/r1/p0/stage-sample.json: 7 figures at 1440x900 and 1024x768 (LN330's
  arts), a turn of 4 steps; multi-target and multi-hit still "none" (ask T7-sample-reach); the early slice's sample
  beside it has both.
- `pnpm gfx` on the input fix: green (93 frames, 109 pictures, 0 failing; facts 505 files, 26 of 26 plants), 3447 s
  under a load average near 40 from other projects. `pnpm gfx:input` follows on the same build.
- Late notes re-read: 56 rows, unchanged.
