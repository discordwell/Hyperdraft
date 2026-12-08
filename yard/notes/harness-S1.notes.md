# S1, frame facts: notes

Unit S1 of `docs/yard/harness/BUILD.md` section 3. Paths: `loops/facts.ts` (new), `loops/gfx.ts`,
`packages/client/src/shared/facts.ts` (new) and its test (`packages/client/test/shared/facts.test.ts`).

## 2026-12-07

- Read BUILD.md 0 and S1, DESIGN.md 7 and 7.4, `SIZE_GRID` in `harness/targets.ts`. No owner late notes file.
- The frames runner is `packages/client/gfx/run.ts`; the live checks are `src/shared/hooks/checks.ts` (`checkPage`),
  reached through `__yard.check`. Neither is in S1's paths, and the hooks file is not either, so the fact walker cannot
  be a new `__yard` hook.
- Decision: the walker (`collectFacts` in `packages/client/src/shared/facts.ts`) is one self-contained function that
  `page.evaluate` sends into the page. It reads only the DOM and, when present, `__yard.observation()`. So it runs on
  any build of the client, an old commit's included, which K0 needs ("S1's fact writer" on old commits). The verdicts
  are pure functions of a fact file, in the same module, and run in Node.
- The three live checks matched: `words` (words at rest), `off-screen` (a control inside the window) and the hand part
  of `choice` (an overlay over the hand). `move-on` is matched too, since the owner's clipped button is its case.
- Built: `packages/client/src/shared/facts.ts` (types, `collectFacts`, the verdicts `wordsProblems`, `offScreenProblems`,
  `moveOnProblems`, `handProblems`, and readings `outsideWindow`, `handCovers`, `untrueNumbers`), `loops/facts.ts`
  (`factsOfPage(page)`, the pass, the cache, the index, the report, three plants), the test
  `packages/client/test/shared/facts.test.ts`. (A `facts` step in `loops/gfx.ts` was written, then taken out: see below.)
- Measured (2 pages, this machine at load average 8 to 30 from other builders): first full pass 366 frames x 5 sizes =
  1830 pages in 220 s, 0 mismatches. Per page about 70 ms load, 70 ms photograph, 90 ms read, 9 ms live check.
  `page.screenshot()` cost 100 to 300 ms a picture; the DevTools protocol's `Page.captureScreenshot` with
  `optimizeForSpeed` gives the same pixels in 32 to 69 ms, so the step uses it. Contrast (decoding the photograph in the
  page) is about half of the read. Not measured at 4 pages: the brief caps measuring runs at 2.
- Coverage of the equality: on real frames the matched verdicts are almost all empty (one words failure at 1024 by 768),
  so the plants carry the non-empty comparisons: the clipped control (move-on and off-screen), the overlay (hand) and a
  wall of words (words), each at 1440 by 900 and 1024 by 768, each compared with the live page too. Plants run on a
  fresh page each: a node or style laid on a reused page stayed into the next plant.
- Found on the way: the number reader first read a hit chip "2×7" as 2 (its count, not its hit); it now reads "hits ×
  hit" into two fields, `enemy N hit K` and `enemy N hit K times`. My bug, caught while writing, so no regression test
  beyond the unit test of `untrueNumbers`.
- Facts, not verdicts, worth S2's eye: 99 pages have a waiting figure's tooltip box partly off the left edge at small
  sizes ("Yard Bull. Not in the fight yet." at x -30 at 1024 by 768); the live off-screen check does not see it because
  it is a focusable span, not a button. 17 pages have Study's upgrade buttons below the window inside a scroller.
- `coveredBy` comes from `elementFromPoint`, as the live checks do, so an overlay with `pointer-events: none` is not
  seen. A cover by paint alone would need the photograph; not built.
- `loops/gfx.ts` left unchanged: the brief forbids a unit to edit a loop's step list, so the `facts` step (after the
  frames pass, same port, passing `--tag`, `--id`, `--frames`, `--workers` through) is in the result for the integrator.
- Final check run (2 pages, load average 30 to 59): 1830 files in 234.6 s, 0 mismatches over 1830 pages, 6 of 6 plants
  shown. Cached rerun: 4.4 s (plants only). 13 unit tests pass. `tsc -p loops` and `tsc -p packages/client` clean.
