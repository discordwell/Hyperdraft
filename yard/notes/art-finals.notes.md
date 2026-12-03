# Art finals: `pnpm art:finals` and the B stand-ins

Run: 2026-12-03. Paths owned: yard/tools/art/ (new finals files; the smallest hook in package.json; an optional
`raining` on scenes.ts's Scene type, no values), art-runs/yard-noir/final/B-standin/, this notes file.

## Plan
1. Read: PROBE recipe 7, sync-art.ts, client catalog.ts, jobs.ts, scenes.ts, story §10, review.py, codex_image.matte.
2. Pixel work in Python (Pillow, as codex_image.py and review.py); every number (crop, scale, canvas, baseline,
   anchor, square, flat size) computed in TypeScript so vitest covers it. finals.ts measures (finals.py measure),
   plans, renders (finals.py render), writes manifest.json.
3. Run on raw/B into final/B-standin, raining override on one outdoor night plate, contact sheets, look.
4. Tests, typecheck, commit tools/art paths and package.json.

## Progress
- B3/mock exists (probe screens in a corrected palette, in progress: battle_alley_dry/rain, court, dawn). My task
  draws no UI colours, so nothing of mine takes its colours; noted for the report.
- raw/B: 126 PNGs (16 sheets, 59 char poses over 15 characters, 22 plates, 16 busts... see report). matte/B
  holds only the pilot's 19 mattes; the finals step mattes the rest itself (codex_image.matte, ~1.3 s each).
- Every raw sprite's alpha has haze to the canvas edge (raw box = whole canvas); after matte: 1 component each,
  no figure touches its canvas edge (none cut by the generator).
- Looked at poses at one constant per character from idle (scratch probe/poses_*.png): heads match across poses
  except the Ragpicker's attack (drawn about 0.85 the idle's scale). Jungle Buzzard's idle is a crouch, so its
  box at the detective's height makes a giant: height 0.75. Rat at 1.0 is a pony: 0.4.
- WebP vs PNG for a sprite (augie idle at 790 px tall): WebP q85 with alpha_quality 100 keeps alpha bit-exact
  (diff 0), and at 3x zoom over cream and over night blue its edge matches the PNG's (no halo, no fringe);
  50 KB against PNG's 329 KB. So sprites go WebP, with an automatic check that the decoded alpha equals the
  source alpha (else PNG).
- Cards: a centred 3:1 cut (the catalog's 1536x512) loses the subject on peephole (3:2: hat and chin),
  sacramental_wine (2:1: the jug tops), hangover (the ice bag), case_board (card corners). So cards keep their
  own aspect at the catalog's width; the client's art strip covers anyway. B's composed face shows art at
  348x214 (1.63:1), the client's strip is 3:1: a disagreement to report.
- Built: tools/art/finals.ts (command, HEIGHTS, geometry, manifest, raining), finals.py (measure, render, sheet),
  finals.test.ts (properties on the geometry; the whole command on painted images: names, WebP, stale final
  removed, both poses on baseline and anchor, no flip, rat at its share, squares centred, flats whole, manifest).
  jobs.ts exports SIZE; scenes.ts Scene gets `raining?`; package.json `art:finals`.
- Mutation check: anchoring on the box's middle instead of the feet fails the painted-images test.
- Ran `pnpm art:finals B --out art-runs/yard-noir/final/B-standin`: 110 finals in ~70 s (-j 4), every one WebP
  (no sprite's alpha changed). raining.override.json there marks bg/case/a_truck_off_pier_nine_act1 (outdoor
  night on Pier Nine, open sky); manifest shows it raining.
- Contact sheets (finals.py sheet over bg/district/flats, scratch probe/sheet_flats_*.png): every pose on the
  baseline (none floats or sinks), none cut, no flip. Size jumps: Ragpicker attack ~0.85 of idle's scale
  (head and sack smaller); Jungle Buzzard attack slightly small. Rat lunges ~50 px forward idle->attack at
  540 px (its anchor is the feet/tail middle). Mugger hit plants the back foot on the anchor (body shifts left).
- Squares (busts 1024, relics 512) centred, no halo; cards whole (6 of 11 not 3:1).
- Disagreements found: sync-art copies only catalog-named files (not manifest.json) and uses skin A's id for
  both final/<A> and public/art/A; actors.ts multiplies real art by row.poseScale (0.86 on augie lens/key/book,
  a packet A stand-in measure) and by ROLE_HEIGHT (minion 0.92, elite 1.0, swarm 0.52), both against the
  manifest's heights; card window 3:1 (catalog, client) vs B's 1.63:1.
- tools tests 40/40, pnpm typecheck clean.
