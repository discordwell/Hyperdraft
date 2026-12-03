# Style B pulp: the catalog on the pulp palette, and the 16 model sheets

Run: 2026-12-03. Paths owned: yard/tools/art/** (not subjects/), docs/yard/noir/style/packet-B.md,
art-runs/yard-noir/** (not style/**, not final/B-standin/, nothing of C), this notes file.

## Plan
1. Set the orange run's images aside (raw, matte, rejected, review, catalog logs) as B-orange.
2. packet-B.md: blocks.md's pulp blocks word for word, the four rulings written in, a dated section quoting the owner.
3. Catalog: pulp prompts for every kind; recast from cast.md; ground and band per scene (Acts 2, 3 extended);
   `raining` on cast.md's four; raining stage line; Act 3's low light pale.
4. Tests: legs and shoes against every band a character can stand on (dE76 >= 20); pulp words; rain only when raining.
5. Read ten prompts of each kind; fix what misleads.
6. 16 sheets: catalog, batch -j 3, judge each and all 16 together, hue.py red+orange share; at most 4 attempts each.

## Progress
- No batch running (pgrep empty). Moved raw/B, matte/B, rejected/B, review/B to <dir>/B-orange; catalog/B's logs,
  pilot lists, full.json, generated.json, matte_report.json and review/ to catalog/B-orange (copies of the old
  jobs.json and sheets.json kept there too). qa/B did not exist. New empty raw/B, matte/B, rejected/B.
  catalog/B keeps its two helper scripts (matte_gate.py, build_generated.py).
- 11:00-11:16Z packet-B.md rewritten as pulp: dated owner section, the four rulings, Act 3's pale light; blocks checked by
  script against blocks.md (8 of 8 word for word, stage lines with ruling 2's phrase only). Tables: Grounds and bands
  (27 plates), Legs and shoes (16 sheet characters). Character colours from cast.md (Augie golden tan per ruling 1;
  Pickpocket jade green leaning blue; Mack and Peacoat "lighter than any night shadow"; Chorister's cassock seafoam,
  since plum on Crown Hill's bruised-plum band measured dE 0). "detective idle" pose words (the probe's ready stance).
- Code: packets.ts (stage by act and weather, raining picture closing, Act 3 raining throws), scenes.ts (Band type,
  ground + band per scene, rain on the four, pale light everywhere, darkBelow names the band), jobs.ts (weather on
  plates, Augie's idle from the packet, a note for any card brief naming no ground). Another run rewrote
  subjects/*.json for pulp meanwhile (every card brief now names its ground), so a card-ground table I first wrote
  was dropped as dead code.
- Tests 48/48, tsc clean. Legs check proved by mutation: the plum cassock on Crown Hill fails with dE 0.0.
- Mistake caught: a Python edit turned a regex's \b into backspace characters in jobs.ts; fixed, grep finds none.
- `pnpm art:catalog B`: 268 jobs + 16 sheets, all drawn (nothing on disk), briefs 111/111 and 56/56.
- 17:17:47Z sheets batch 1 started: codex_image.py batch catalog/B/sheets.json -j 3 (16 jobs), log catalog/B/sheets1.log
- 17:25:57Z sheets batch 2 started (5 jobs: augie, butler, mack, mugger, yard_bull; lines amended), log catalog/B/sheets2.log
- 17:22:35Z batch 1 done: 16 ok, 0 failed, 37-57 s wall each. Verdicts (each read full size):
  - APPROVED attempt 1: big_sal (camel coat nearly cream as a cape, wine three-piece, slate tie, gold chain and rings,
    pearl-grey fedora; shoes came wine, line says black), chorister (Act 3 stipple; bone surplice over a seafoam cassock
    hiding the feet, mauve hymnal with ochre edges, singing; hymnal at the chest, not "high"), goon, jungle_buzzard
    (1774x887), nightbird (cigarette high left, clutch low right, fox stole, grey cloche), peacoat (cobalt open, dark
    round buttons, laughing), pickpocket (jade coat leaning blue, not olive; reach and watch, other hand in pocket),
    professor (dusty violet gown with holes, black mortarboard, yellow tassel, pointer raised), ragman (fifty coats,
    ledger chained left, hook pole right), ragpicker (denim coat, sack above the head; trousers came taupe, line says
    light grey), sewer_rat (2172x724). All face as asked; three views at one scale; no floor or text.
  - REJECTED (rejected/B/log.md): augie (amber-ochre coat, hue 31 sat 0.78, against ruling 1), butler (navy coat,
    green waistcoat), mack and mugger (prop in the right hand in all views, line said left), mugger and yard_bull
    (teal and sea green read as one family with the Pickpocket's jade, and they share Fulton, Ninth, the corner and
    the paddy wagon).
  - Set (review/B/sheets1/sheets.png, hue.py --key auto): red 10.0% + orange 15.4% = 25.4% (old orange sheets 60.2%
    measured the same way here; covers 34%). hue.py counts flesh and cream in orange.
- Amended lines (packet B): Augie's coat "the pale tawny colour of a lion's hide, soft rather than bright, plainly a
  colour and plainly not yellow, mustard or orange"; Butler "true black, never navy or blue" with each white piece
  named; Mack and Mugger name no hand; Mugger crimson; Yard Bull a true black oilskin. New Main column in Legs and
  shoes, and a test that enemies one case stages together differ in Main (proved: Mugger "green" fails on Fulton,
  Ninth and the corner). Tests 50/50.
- 17:29:43Z batch 2 done (5 ok). APPROVED attempt 2: butler (true black tailcoat, white front, waistcoat and bow tie, grey striped trousers, gloves, tray), mack (razor low in one hand, consistent in all views), mugger (crimson jacket, mustard cap, pipe overhead in one hand), yard_bull (true black oilskin, Prussian cap, brass lantern left with pale glass, club right). augie a2 set aside (rejected/B/log.md); batch 3: augie attempt 3, log catalog/B/sheets3.log
- batch 3: augie attempt 3 APPROVED (coat a soft golden tan, median #BA793D, HSV saturation 0.67 against 0.74 and 0.78
  before; tape left, brass button top of the right-front row, dark horn below, crushed brown fedora with a cream band,
  red tie, dove-grey suit, oxblood shoes, stoop; three views facing right). a2 superseded, in rejected/B.
## Result
- 16 of 16 sheets approved in art-runs/yard-noir/raw/B/sheet.<id>.png; 22 generations (16 + 5 + 1), 0 failed calls.
  Attempts: augie 3, butler 2, mack 2, mugger 2, yard_bull 2, the other 11 one each. 16 of 16 sidecars carry the
  catalog's current prompt. Contact sheet: art-runs/yard-noir/review/B/sheets/sheets.png; hue: review/B/sheets/hue.json.
- Set measure (hue.py --key auto, mean over the 16): red 11.7% + orange 15.8% = 27.4% (the orange run's sheets 60.2%,
  re-measured here the same way; covers 34%). hue.py counts flesh, cream and tan in orange, and most of the blues and
  greens on a sheet's grey key read as muted (C* under 20), so the cool bands are undercounted (azure 2.6%).
- By eye as a set: tan, wine and cream, black and white, white and seafoam, white and grey, blue-grey with a red
  blanket, slate blue, crimson, red, cobalt, jade green, violet, patchwork, denim, grey, black: no two enemies a case
  stages together share a family (now a test), and the detective's tan is nobody else's.
- Known small departures, not blocking: Big Sal's shoes came wine (line: black); the Ragpicker's trousers taupe
  (line: light grey); the Chorister's hymnal at the chest (story: "high"); the Yard Bull's cap carries a small brass
  badge; Mack's razor and the Mugger's pipe are in the right hand in all views (lines name no hand).
- Tests 50/50; pnpm typecheck exit 0.
