# Style B pulp: the office, the city map and the screens between cases

Run: 2026-12-06 (started 03:10 local). Goal: paint what the hub design asks (yard-hub worktree
docs/yard/noir/bible/hub/office-and-city.md §10, hotspots.json, sketches), to the finished set's standard and by its
pipeline (top-up 2 and 3's and art-acts' notes are the method), painting ahead of the client with the art tool's own
rows; measure the map's and the office's hotspots on the painted pictures into the manifest and draw them back; then
freeze final/B whole at final/B-frozen-hub. Paths owned: yard/tools/art/**, docs/yard/noir/style/packet-B.md (tables
only), art-runs/yard-noir/** except final/B-frozen-* and review/, this file. Image calls: codex_image.py batch -j 3,
one batch at a time.

## Plan
1. Read the method notes, the design (all of it), hotspots.json, the sketches, the tool. Baseline tests.
2. Tool: hub.ts (the hub's pictures: key, file, act, canvas, prompt parts, refs, final layout, composites), rows and
   jobs for them, people.ts for Doc, Ida and the vendor (+ the vendor's bust), packet B Legs rows, finals layouts and
   the manifest's `hub` (re-measured hotspots), hub.py (layout guides, tile references, composites, lights layers).
3. Batches: the map's and the office's base from layout guides; then tiles, night repaints, windows, props, glass,
   panels, shops, library, people; then redos.
4. Measure hotspots on the paintings; draw back. Looks alone and in place. Hue. Finals, sheets, tests, commit, freeze.

## Progress
- Baseline: art tests 86/86. No notes file before this run.
- Tool (committed 9ef29be0): hub.ts (24 pictures: key, act, canvas, prompt lines, closing, refs, final layout; the
  tiles), hubspots.ts (measured hotspots pinned to raw sha; hub.json for hub.py), hub.py (guides, tile references,
  composites: tiled, lights, glass), hub.design.json (the design's hotspots.json, af5f415f), rows/jobs/finals for
  them, people.ts STATION_PEOPLE (Doc, Ida, the vendor), packet B Legs rows for the three. Art tests 86 -> 94.

## Decisions
- The map is painted whole from a flat layout guide drawn from the design's polygons (hub.py guides) and passed as a
  reference; it kept the guide's layout almost exactly. 3200 px from a 1536 canvas: four overlapping 3:2 tiles painted
  again from the whole's enlarged parts, registered onto the whole by TV-L1 flow and laid back as detail only (the tile
  less its blur at 3 px) over the whole's colour, trusted only where its blurred colour agrees. The office the same way.
- Lights: each act's night painted again from the map; a light is what the night lit (brighter than dusk) or turned warm
  (the clock face), a local bright point inside the act's districts (plus Act 1's gate, Act 2's tunnel mouth box, Act
  3's Kessler-yards box), enlarged with a soft glow onto a clear 3200x2000 layer. The client darkens the map in code.
- The office's window panes painted flat magenta and keyed clear, so the act's window view is drawn behind the
  painting, sash bars over it. The wall map is the painted map (second reference). The blotter is painted bare (Act 2
  wants it bare); Act 1's four dollars are an extra prop, office/prop/dollars. The door glass is painted blank: the
  reversed lettering A. SLOANE · INQUIRIES is for code (an image model letters badly, worse reversed).
- Door-glass visitors: each painted plainly (Ida and Tuesday from their busts), frosted by hub.py into the measured pane.
- Station figures face screen-left: each stands at the right of its lead's vignette (§3.4).
- The library and the Bell in Act 2's core (the pulp core; Act 3's is weird), window.3 in Act 3's (the League's lamp).

## Images
- hub1 (09:27:45Z-09:34:44Z, 7:00): 23 ok. PASS the map whole, the intro city, Dot and stairs panels, the pawnshop,
  the library, the three windows, five props, four visitor figures, the vendor's bust, Doc and Ida. REJECT four_dollars
  a1 (stitch-like cuts on the knuckles read as wounds this close) and gilded_bell a1 (2:1 canvas: a 16:10 screen cuts the
  bell's window; the bar top a thin line).
- hub2 (09:34:57Z-09:39:03Z, 4:06): 11 ok: the map's four tiles, the office whole, three nights, the vendor, both redos
  (PASS: chapped hands with no cuts; the Bell at 1672x941 with a broad bar top).
- hub3 (4 jobs): the office's four tiles, ok. 38 calls in all, none failed.
- Composites: the first lights layers on plain grey flow ran 50 px astray (night vs dusk): flow now on locally
  normalized grey for lights (median under 1.3 px); smoke and white fronts dropped by the night-vs-dusk test. The first
  office composite smeared wall strokes into ghost streaks (flow 45 px on a plain wall): flow smoothed and capped at
  12 px and detail trusted by colour agreement. Visitors first stood low and sharp in the pane: raised and frosted more.

## Hotspots (measured on the paintings, drawn back)
- Map: districts traced by colour family (catalog/B/hub_districts.py, a random forest on the design polygons' insides);
  landmarks, buildings, Act 1's gate and moved pins read on grid crops (looks/hub/measure); hub_mapspots.py checks every
  pin and building in its own district and no other, the gate in the Hill: no fault. Pins moved to their painted
  landmarks: the water tower, the jungle (under the viaduct's arches, where Act 1's fire is), the Ragman's three (a
  tenement under the viaduct), the morgue, and the Ashworth pair to the house Act 1's night lights. The office's boot
  sign and Sorkin's balls are not painted at map size: their buildings keep the design's boxes on the Flats' tenements.
- Office: the twelve things, the panes' box (from the key), the door glass, the wall map's paper, five arrival spots.
- Shops: counter (drawn over the host), top (the wares), removal (spike, slate), host placement (Sorkin, Rosa).

## Result
- Hue (looks/hub/hue_hub.json): map 17.8 red+orange, office 30.2, windows 7.1, props 37.3, intro panels 30.8 (set
  panels 25.8), shops 12.7, library 7.9; whole set 29.5 -> 28.9, near-black 23.6 -> 23.9.
- Matte: the 13 new cut-outs real alpha, edge gate pass but the chalk mark (3 components: its broken strokes, as asked).
- final/B: 28 files added, manifest.json changed, nothing else (looks/hub/final_B_*.sha). qa/B/hub.json 36 verdicts,
  generated.json 466 ok/pass, hub calls 38 ok. Sheets: sheets/hub-art-B (14). Tests: art 94/94, client 284/284,
  typecheck 0; parseManifest reads the manifest (47 characters, 24 people). Frozen: final/B-frozen-hub (459 files,
  sha list equal).
