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
