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
- `pnpm gfx:input` on the same build (51 min under load): 39 pass, 10 fail. The four I fixed pass (drag, hand x2,
  stage-contract). wide-card (T7-early-chip-text) and start.spec at 1440 (T7-early-hero-entry, and "frames of the
  fight: 0") as before. New, each a timeout or a timing under a load average of 30 to 43: build-file (title's commit
  not within 5 s), fan (180 s), play's runs (1200 s), resize (600 s), start at 1024 motion off. Running those five
  specs again alone (`--workers=1`).
- Late notes re-read: 56 rows, unchanged.
- The five run again alone (`--workers=1`), same build: build-file, fan, play (both tests: the runs from the title by
  the page's own controls, and the recorded run), resize and start at motion off pass. start.spec at light and lively
  fails "the hero comes in from the left" x4 (ask T7-early-hero-entry). With wide-card (T7-early-chip-text), the input
  loop's only failures are the two open harness asks.
- Next: the gate.
- Gate (`yard check`, no records made): 26 of 29 pass. screen.clipping (gate) fails on Cowcatcher's name at 1024x768
  in rest-fight and fight-hook only: the fight unit's 1.08 px reading, ask T7-name-slack (harness), left as the
  architect said, not papered over. art.screens read nothing (no stamp of the build): running the gate again with
  `--record`, which composes the screens from this build. words.cold-read-list waits on the cold read.
- Late notes re-read: 56 rows, unchanged.
- Gate with `--record` (screens composed from build 1465dae1432a): 25 of 29 pass. Blocking gate: screen.clipping
  (Cowcatcher, T7-name-slack). Band art.screens fails 25: fights in Acts 1 and 3 hold 3.2 to 3.6 hues against the
  carried 3.83 (the kept style's own fights hold 3.86 to 4.89, so the fault is ours); over-the-moon and steerworks
  busier in the figure band at 1280, 1920, 2560; the intro's two scenes 1.76 to 2.31 against 2.40; home at 1920 and
  2560 3.77, 3.80.
- Probes for the band round (scratch): 15 candidate fight frames composed at 1280 and 1920; no Act 1 or Act 3 frame
  reaches 3.83 (3.1 to 3.5), Act 2's town 4.15 and the ten flatcars 3.84. Violet leads 54 to 65% where the kept
  style's fights lead 37 to 45%. The band's plum cleared: +0.1 to +0.15 in Acts 1 and 3. What remains is the page's
  plum ground round the stage (the band's area and the window's margins), where the kept style's screens drew the
  act's ground to the edges. Carried to the band round, not chased here.
- Late notes re-read: 56 rows, unchanged.
- Checkpoint "composed screens" 229c7bbed: the 51 screens and scenes the gate made from build 1465dae1432a.
- Cold read, first run: claude-opus, codex and claude-sonnet seated; 120 lines asked of each, 98 left; 13 lines fail
  by rule first. Running it again for the 98.
- Report written: run/results/T7/r1/p0/integrator.md (the cold read's line still to fill).
- Late notes re-read: 56 rows, unchanged.
- Cold read, second run: ok, 360 answers on file. `words.cold-read-list` lists 142 lines (78 cut, 51 not cold, 13 by
  rule; the place names B5.22 keeps among the 13). Readers' cache committed: checkpoint "cold read" a7c251fd7.
- Handoff and stage sample stand (no content change since; the sample was written after the input fix).
- Report final: run/results/T7/r1/p0/integrator.md. Late notes read before finishing: 56 rows, unchanged.
