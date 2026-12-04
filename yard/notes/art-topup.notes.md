# Style B pulp top-up: six bystanders, Augie's force pose, eight plates

Run: 2026-12-03 (from about 23:40 local). Goal: paint what encounter v2 needs and the set never had, to the finished
set's standard and by its pipeline, so it drops into the game: `person.<id>` for bridget, landlady, lottie, june,
tuesday, sorkin; `char.augie.force`; plates for chalk_on_the_water_tower, the_jungle_under_the_viaduct,
twelve_dollars_and_a_watch, coffee_in_the_jungle_act1, ninth_street_shakedown, bg/act/1, bg/act/2, bg/act/3.
Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md (tables only), art-runs/yard-noir/**, this file.
Not touched: yard/packages (read only), other worktrees. Image calls: codex_image.py batch -j 3, one batch at a time.

## Plan
1. Read packet B, the pulp notes, the tools, story, audit 5.5, encounter-v2 6 and 7. Baseline tests.
2. Tool: the art tool's own rows (client rows, plus rows it paints ahead of the client: person figures, Augie's force,
   plates staged on a district or an act that scenes.ts now describes); `person` kind in jobs (bust passed as
   reference) and finals (manifest `people`); tests.
3. Scenes for the 8 plates; packet B tables (grounds and bands, legs and shoes with the bystanders).
4. `pnpm art:catalog B`; jobs.json differs only by the 15 new keys; batch them; matte the 7 sprites.
5. Look at each alone and in place (person on its plate beside the detective and the case's enemies at game size;
   plates in the grid; force in Augie's onion); redo with a recorded reason in amendments.json.
6. `pnpm art:finals B`; DRAWN_SCALE check for force; contact sheets; hue spread; commit tool and doc changes.

## Decisions
- bg/act/N in the client (read only): resolve.ts plateKeyOf falls back to bg/act/<act> for a case with no bg/case row
  (none today, since the catalog makes a row for every case), and skin A's title shows bg/act/1; skin B's title
  shows bg/district/flats. The drawn stand-in for bg/act/N is the act's main district (settings.ts ACT_DISTRICT:
  flats, lantern_row, crown_hill). So an act plate is the act's general place, the fallback for any case of that
  act: it must hold every enemy of the act and must not copy its district plate.
- No red or orange band or ground on the new plates (task: red and orange share must not rise), no navy band.

## Progress
- Baseline: art tests 62/62.
- Tool (commit bf1b54bf): rows.ts (art rows: client rows + person/<id>, char/augie/force, a case's own plate once the
  packet has a scene for it; finals un-parent by raw existence), people.ts (six bystanders: name, cases, facing,
  height share, canvas, look in the bust's colours, pose; BYSTANDER sentence), jobs.ts person kind (bust passed by
  path, BUST_REFERENCE first), bgAct painted when a cleared packet has its scene, finals.ts `people` in the manifest,
  scenes.ts 8 scenes, packet B rows (8 plates, 6 bystanders' legs and shoes). Tests 68/68 (6 new); mutation: coffee on
  plum fails "no two plates next to each other ... the same band" (the jungle beside coffee). `pnpm art:catalog B`:
  jobs.json differs from before in exactly the 15 new keys; sheets.json identical.
- Bands chosen (none navy, red or orange): chalk peacock (no Mack there: Mack's legs measure ΔE 19 on peacock),
  jungle plum, coffee teal (a street case: every regular Act 1 enemy, Tuesday's olive ΔE 34), twelve peacock, ninth
  sea green, act 1 plum (holds Big Sal: wine and oxblood fail his trousers at ΔE 8 and 7), act 2 teal, act 3 bruised
  plum (Act 3's core). Set after: navy 8, green 7, teal 7, plum 7, red 3, peacock 3 (was 8/6/5/4/3/1).
- topup1 (05:58:01Z-06:03:05Z, 5:04): 15 ok, 0 failed. Matte (matte_gate.py jobs.json): 7 new sprites real alpha,
  RGBA, components 1, edge_px 1 (fringe 3 on the six people, the known gouache ring; packet B gates on edge_px).
- Looks, alone and in place (scratch finals + sheets.py with SHEETS_FINAL/SHEETS_OUT; people rows at 1440 wide):
  - PASS all six people: bridget (cap, navy dress, apron, hands at chest, eyes down; on the wine band among the casks),
    landlady (hair net, sage print, apron, keys, hand at collar; plainly not Ida), lottie (kerchief, rose cardigan,
    sooty nightdress, slippers, hand on a door post, coughing; by the plate's door), june (cloche, royal-blue coat,
    handbag, on a walnut bench, looking left), tuesday (greatcoat, eyepatch, chalk, grey drum with small pale flames;
    reads on both jungle plates), sorkin (eyeshade, spectacles, apron, loupe, hand on the ledger, behind a walnut
    counter). Shares tuned by face size beside the detective and the Nightbird: lottie 1.08 -> 0.95 (her post only
    reaches her kerchief), sorkin 0.95 -> 0.9 (face larger than the detective's).
  - PASS char/augie/force: shoulder into screen-right, coat flaring, back leg braced; brass button top right front,
    tape on the far left fist. Drawn a fifth small: finals.py drawn 0.800 (18 matches, range 0.79-0.82), hat to chin
    78 px against 95: DRAWN_SCALE entry; re-measured 1.012 with it. Augie's canvas 487x815 -> 737x815 (anchor 360).
  - PASS chalk_on_the_water_tower (band hue 195 as Fulton's peacock 193), the_jungle (plum hue 317 as Dot's room
    327; cream sky behind heads as on the Flats), coffee_in_the_jungle (teal 183, morning sun, signal arms), act 1
    (plum 323, gasholder).
  - REJECT twelve_dollars (lit left wall behind the detective, lit lower railings, neon lime), ninth_street
    (magazines mid-band, red brick and cerise sky, band hue 173), act 2 (violet floor), act 3 (pale gateposts
    behind the detective and an enemy, p95 181-187). Scenes rewritten, reasons in amendments.json and rejected/B/log.md.
- topup2 (06:16:43Z-06:18:34Z, 1:51): 4 ok. PASS ninth_street try 2 (sweet-pea pink sky hue 319, grey stone, magazines
  high under a taller kiosk's roof, band hue 167), act 2 try 2 (grey brick, teal floor), act 3 try 2 (gates between
  the characters, posts dark in the band; urns just above heads, p95 171 as Crown Hill's). REJECT twelve try 2: the
  lit wall gone (p95 108) but the deck filled the top, the green only a corner; deck rewritten as a narrow strip.
- topup3 (06:21:25Z, 0:58): 1 ok. PASS twelve try 3 (spring-green sky carries the top, stairs at the right where the
  Peacoat waits), weakest: the stairs' lit upper flight reaches the band's top behind the second enemy slot (p95 213).
- `pnpm art:finals B` -> final/B: 283 finals; against a sha256 snapshot exactly the 15 new files were added and the
  eight old Augie poses and manifest.json changed. The Augie poses are only re-padded (canvas 487x815 -> 737x815,
  anchor 187 -> 360): their alpha-box crops are pixel-identical and sit at the same offset from the anchor. Every
  other character's entry and every background's weather unchanged; manifest gains `people` (6) and Augie's `force`.
- Sheets rebuilt (review/act1-art-B: chars, backgrounds with 35 plates and the act plates last, people (new), cards,
  relics, busts, panels, battle frames); content.ts now writes the art rows, bands and people; sheets.py takes
  SHEETS_FINAL/SHEETS_OUT and draws a people sheet. Second looks done on the real finals: backgrounds grid (every new
  plate among the 27), people rows, Augie's onion row.
- Hue (scratch huegroups.py, hue.py's bands, per-image mean, review/act1-art-B/hue_topup.json): new plates red+orange
  6.1 against the set's plates 15.0 (any lightness 6.1 vs 21.5); bystanders 28.7 against the cast's 32.4 (Sorkin the
  reddest at 57: counter, tie, flesh); force 63.1 against Augie's other eight 63.8 (his coat); whole set 35.4 -> 34.5.
- qa/B/topup.json: 15 verdicts (pass, with each redo's history); generated.json rebuilt (build_generated.py reads
  topup<N>.log): 283 ok, 283 pass, topup calls 20 ok, 0 failed. Tests 68/68; `pnpm typecheck` exit 0.

## Result
- 15 new finals in art-runs/yard-noir/final/B, all passed alone and in place. 20 image calls in 3 batches, 0 failed.
  Redone: twelve_dollars (3 tries), ninth_street, act 2, act 3 (2 tries each); reasons in amendments.json, scenes.ts
  comments and rejected/B/log.md.
- Left for the client: Sorkin's own counter stands in front of the pawnshop plate's desk when staged at 0.45; a spot
  clear of the desk reads better. A bystander's prop (bench, drum, post, counter) sways with the figure.
