# Style B pulp: generate the whole catalog

Run: 2026-12-03. Paths owned: art-runs/yard-noir/** (not style/**, not final/B-standin/, nothing of C), this notes
file. No prompt or code changes. Logs: art-runs/yard-noir/catalog/B/full<N>.log (one per batch run) with
full<N>.time stamps; matte reports in catalog/B/matte_report.json; the per-key record in catalog/B/generated.json.

## Plan
1. `pnpm art:catalog B`; batch catalog/B/jobs.json with `codex_image.py batch -j 3` in the background (the pilot held
   nothing back); rerun until every job has an image or has failed 3 times. Stop on "no image tool" or a usage limit.
2. Matte every transparent raw/B/x.png -> matte/B/x.png with catalog/B/matte_gate.py (the stopped run's helper);
   gate alpha real, sidecar mode RGBA, components 1, fringe_px <= 2 (PROBE recipe 3); edge_px <= 2 (packet B) beside
   it. No judging of pictures here.
3. generated.json with catalog/B/build_generated.py: raw path, matte path, gate, attempts, wall time; totals.

## Progress
- `pnpm art:catalog B`: 268 jobs + 16 sheets; jobs.json and sheets.json byte-identical to the pilot's. 38 exist
  (pilot-approved), every sidecar's prompt equals jobs.json's. 230 to make: card 99, relic 52, char 45, bgCase 17,
  bust 14, panel 2, bgDistrict 1; 111 transparent (127 transparent in all). All refs exist. No batch running.
- 2026-12-03T18:04:18Z full1 started: `codex_image.py batch catalog/B/jobs.json -j 3` (background), log full1.log, stamps
  full1.time, stderr full1.err. The batch prints nothing for a skipped job (only ok and failed lines).
- build_generated.py: pilot rejects are now counted from rejected/B/<stem>.a<N>.png (the pulp naming; it looked for
  _v<N>). The 16 pilot mattes' sha256 saved before re-matting (scratchpad) to confirm the re-matte is identical.
- 18:14Z full1: 30 ok, 0 failed, 30 of 30 RGBA, 50-68 s wall each (about 20 s per image at -j 3).
- First matte pass (matte_gate.py jobs.json, 46 transparent images so far): the 16 pilot mattes re-matted byte-identical
  (sha256 check). Alpha real and RGBA on all 46. Recipe gate (fringe_px <= 2) fails 27, all on fringe_px 3 with edge_px 1:
  packet B's sprite rule (line 316) says gate B on review.py's edge_px, not fringe_px, since the gouache edge's 96%-opaque
  rings miss the 250 snap. Edge gate fails 1: char/butler/attack, components 2 (largest_share 0.988: a small separate
  piece; the pose tips papers from his tray). Gate failures are recorded, not regenerated (the review stage judges).
- 18:35Z full1: 101 ok, 0 failed (about 18 s per image). Monitor left to expire; waiting in foreground loops.
- 18:40Z full1: 128 ok, 1 failed: card/jimmy, moderation_blocked (HTTP 400, 'flagged the output as illicit'; request 2f0ee848-5995-4b09-98e2-b753ef8fc8bd). Not a usage limit; retried later.
- 19:00Z full1: 211 ok, 2 failed; second failure relic/brass_knuckles, moderation_blocked ('illicit'; request e08c0744-d125-4c29-bd22-c5513462bb0b).
- 19:04:17Z full1 done (59 min 59 s wall): 227 ok, 3 failed, 38 skipped; 227 of 227 RGBA where asked. All 3 failures
  moderation_blocked ("illicit", on the output): card/jimmy, relic/brass_knuckles, relic/violin_case
  (request 88d3cacf-0655-4ecb-9f6f-245534784b45). catalog/B/retry_jobs.py writes retry.json (jobs with no image and
  fewer than 3 failed calls across full<N>.log).
- 19:04:34Z-19:05:23Z full2 (retry.json, 3 jobs): relic/violin_case ok (RGBA, attempt 2); card/jimmy moderation_blocked
  again, this time "rejected the prompt under `violence`"; relic/brass_knuckles moderation_blocked ("illicit") again.
- 19:05:30Z-19:06:13Z full3 (retry.json, 2 jobs): card/jimmy and relic/brass_knuckles moderation_blocked a third time
  ("illicit" on the output both; requests 03aea148-6f85-44e5-bb08-cde6418b83c4, 11a72fd0-f128-444a-9d5d-6343fe72b362).
  Given up at 3 failed calls each: the image tool's moderation refuses a hand jimmying a window sash and a set of brass
  knuckles as written; a rewritten brief is outside this run (no prompt changes). retry_jobs.py: 0 to make.
- 19:06Z matte_gate.py jobs.json: 126 transparent images matted raw/B -> matte/B (80 new this pass; report
  catalog/B/matte_report.json, stdout catalog/B/matte_gate.out). Alpha real 126/126, sidecar RGBA 126/126,
  components 1 on 125 (relic/loaded_dice 1), edge_px 1 on 123 and 2 on 3 (bust/doc, bust/haller, relic/rabbits_foot).
  Recipe gate (fringe_px <= 2): 32 pass, 94 fail (93 on fringe_px 3 alone; char/butler/attack on components 2 too).
  Packet B's edge gate (edge_px <= 2): 125 pass, 1 fail (char/butler/attack, components 2, largest_share 0.988).
- 19:06Z build_generated.py jobs.json -> catalog/B/generated.json. Every sidecar's prompt and flag equal jobs.json's;
  transparent jobs 126/126 RGBA, the others 140 RGB.

## Result
- 266 of 268 catalog images exist in raw/B (38 from the pilot, 228 made here); 2 given up after 3 moderation blocks
  each: card/jimmy (hands driving a jimmy bar under a window sash) and relic/brass_knuckles. Kinds: char 55/55,
  bust 16/16, bgCase 22/22, bgDistrict 5/5, panel 3/3, card 110/111, relic 55/56. The pilot held nothing back.
- Cost: 235 image calls (228 ok, 7 failed, all moderation_blocked; no usage limit, no missing image tool), 3 batches,
  61 min 31 s of batch wall time (full1 59:59 for 230 calls, about 15.7 s a call at -j 3; full2 49 s; full3 43 s);
  the stage ran 18:02Z to 19:07Z. Per-image wall in the sidecars sums to 10,662 s (overlapping at -j 3).
- Mattes: 126 in matte/B; gate results above, per key in generated.json. Nothing judged by eye here (next stage).
- Files: art-runs/yard-noir/catalog/B/{full1,full2,full3}.{log,time,err}, retry.json, retry_jobs.py (new),
  matte_report.json, matte_gate.out, generated.json; build_generated.py now counts pilot rejects by <stem>.a<N>.png.
  Nothing written under style/, final/B-standin/ or anything of C; no code, prompt or git change.
