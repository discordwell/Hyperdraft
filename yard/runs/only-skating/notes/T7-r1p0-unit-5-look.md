# T7 r1 p0: unit-5-look, notes

Unit "look" of the architect's plan (run/results/T7/r1/p0/architect.md). Paths: client/art.tsx, client/skin.tsx,
client/glyphs.tsx, client/standins.tsx, client/test/look.test.tsx, yard/games/only-skating/art/tables.ts,
yard/games/only-skating/style/poses.json, docs/yard/only-skating/style/packet-hot-rose.md.

## Log

- Read worker.md, the brief, late notes (LN257 to LN373, 53 rows, none new), the architect's report, shape.tsx, the
  packet, the T6 referee's findings 1 to 5, the shell's look types (ArtTable, StageTable, Skin, GlyphSet), the stage's
  backdrop and figure loading, delve's and mothlight's art tables, the compose inks (frame.py).
- Plan: PALETTE from compose/frame.py's inks; the dark ground (LN314 finding 1) as a veiled copy of each Act 1 and 2
  plate served as a picture (an SVG at the plate's own size with the plate inlined), so the stage covers it at its
  own shape and a resize never stretches it; the paper rim is the skin's stage keyline. Stand-in poses served through
  `figure()` as drawn SVGs, so each pose is its own drawing.
- Wrote client/skin.tsx (PALETTE from frame.py; GROUND; the `zine` skin; paper keyline rim), client/standins.tsx (every
  foe's party silhouette in idle, attack, hit; bosses add contact, defeat; plates, intro pictures, cards, parts, map
  pages), client/art.tsx (finals by vite glob; the veiled plates inlined into an SVG at 1672x941 served as a picture;
  stand-in poses through `figure()`; Scuff's air poses `pop` and `seven_twenty` from her painted attack with LIFTS),
  client/glyphs.tsx (every GLYPHS name, every party face, plus unread/left/waits and flip/grind/grab/plain).
- Previewed every drawing in a headless browser (scratch preview/). Mended: crawler heap aspect, the lord's defeat
  clipped, key-ink parts lost on the dark ground (privateer hat, bailiff coat), Scuff outside card and scene pictures,
  the Sister's headdress (now a winged cornette).
- client/test/look.test.tsx: 21 tests pass. tsc clean on the client and its tests. The shell's colour lint passes.
- Late notes re-read: 53 rows, none added.
- Added Scuff's 720 in 2D (her pop with four half-turn spin lines, at her idle's scale), art tables' briefs for the
  intro's zine and road, poses.json's code poses (seven_twenty and every playable card's slug), the packet's as-built
  section 4, motion notes and section 12 (stand-ins, LN314 notes for Codex).
- Filed asks T7-faces and T7-cost-slot to harness.
- Final: look.test.tsx 23 pass; tsc clean on client, its tests and the art project; the shell's colour lint passes.
  Late notes re-read before finishing: 53 rows, none added. Report: run/results/T7/r1/p0/unit-5-look.md.
