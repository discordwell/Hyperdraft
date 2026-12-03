# Style C art: generate the whole catalog

Run: 2026-12-03. Paths owned: art-runs/yard-noir/**, this notes file. No prompt or code changes.
Logs: art-runs/yard-noir/catalog/C/full<N>.log (one per batch run), matte reports in
art-runs/yard-noir/catalog/C/matte_report.json, the per-key record in generated.json.

## Plan
1. `pnpm art:catalog C`, then `codex_image.py batch jobs.json -j 3` in the background; rerun until
   every job has an image or has failed 3 times. Pilot held nothing back.
2. Matte every transparent job raw/C/x.png -> matte/C/x.png; gate alpha real, mode RGBA,
   components 1 (every char, bust and relic prompt asks for one figure or one object), fringe <= 2.
3. generated.json: raw path, matte path, gate, attempts, wall time; totals.

## Progress
- 13:34Z `pnpm art:catalog C`: 268 jobs, byte-identical to the pilot's jobs.json; 36 exist
  (pilot-approved), 232 to make (card 99, relic 51, char 44, bgCase 19, bust 13, bgDistrict 4,
  panel 2). Transparent: char 55, bust 16, relic 56. No other batch running.
- 13:34:23Z full1 started: `codex_image.py batch jobs.json -j 3` (background), log full1.log,
  start/end stamps in full1.time. First 3 (augie key, book, lips) ok, RGBA, ~60 s wall each.
- Helpers (art-runs, not code in git): catalog/C/matte_gate.py (matte raw/C -> matte/C with
  codex_image.matte, gate, matte_report.json; re-mattes only a changed raw) and
  catalog/C/build_generated.py (generated.json from jobs, full<N>.log/.time, sidecars, matte report;
  pilot images' attempts = 1 + their rejected versions). Pilot's 19 transparent images re-matted:
  19/19 pass.
