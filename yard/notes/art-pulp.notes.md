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
