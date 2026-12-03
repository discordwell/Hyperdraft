# Style B art: generate the whole catalog

Run: 2026-12-03. Paths owned: art-runs/yard-noir/** (not style/**, nothing of C), this notes file. No prompt or
code changes. Logs: art-runs/yard-noir/catalog/B/full<N>.log (one per batch run) with full<N>.time stamps,
matte reports in catalog/B/matte_report.json, the per-key record in catalog/B/generated.json.

## Plan
1. `pnpm art:catalog B`; batch catalog/B/full.json (jobs.json minus the pilot's hold-back,
   bg/case/sorkins_vault) with `codex_image.py batch -j 3` in the background; rerun until every job has an image
   or has failed 3 times. Stop on "no image tool" or a usage limit.
2. Matte every transparent job raw/B/x.png -> matte/B/x.png; gate alpha real, sidecar mode RGBA, components 1
   (every char, bust and relic prompt asks for one figure or one object), fringe_px <= 2 (PROBE recipe 3). Also
   record review.py's edge_px, the gate packet B names for B (the pilot found fringe_px 3 on good B sprites).
   No judging of pictures here.
3. generated.json: raw path, matte path, gate, attempts, wall time; totals.

## Progress
- `pnpm art:catalog B`: 268 jobs + 16 sheets; jobs.json identical to the pilot's in every field but
  sorkins_vault's status (now drawn: its two attempts are in rejected/B). 41 exist (pilot-approved); 41 of 41
  sidecars carry the current prompt except sorkin_writes_everything_down ("stays", known).
- catalog/B/full.json = jobs.json minus bg/case/sorkins_vault: 267 jobs, 226 to make (card 100, relic 52, char 45,
  bust 14, bgCase 10, bgDistrict 4, panel 1); 111 of them transparent (127 transparent in all). No other batch
  running.
- 15:21:57Z full1 started: `codex_image.py batch catalog/B/full.json -j 3` (background), log full1.log, stamps
  full1.time. First 3 (augie key, lens, lips) ok, RGBA, 56-66 s wall each (about 20 s per image at -j 3).
- Helpers (art-runs, not code in git), adapted from C's: catalog/B/matte_gate.py (raw/B -> matte/B with
  codex_image.matte, plus review.py's edge_px; gate = recipe's, gate_edge = packet B's with edge_px <= 2 in place
  of fringe; matte_report.json; re-mattes only a changed raw) and catalog/B/build_generated.py (generated.json;
  pilot images' attempts = 1 + their rejected versions; --held marks the hold-back).
- First matte pass over the 19 transparent images so far: alpha real, RGBA, 1 component on all 19; fringe_px 3 on
  12 (the pilot-approved ones included), edge_px 1-2 on all, so 12 fail the recipe's fringe line and 0 fail
  packet B's edge gate. As the pilot found: the gouache edge's two 96%-opaque rings miss the 250 snap.
  Gate failures get no regeneration here (that is a judgement for the review stage); they are listed.
