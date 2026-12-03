# Style B art: the cleared treatment in the catalog, and the 16 model sheets

Run: 2026-12-03, from 14:26Z. Paths owned: yard/tools/art/** (not subjects/), docs/yard/noir/style/packet-B.md,
art-runs/yard-noir/** (not style/**, nothing of style C), this notes file.

## Plan
1. packet-B.md: the cleared blocks from art-runs/yard-noir/style/B2/cleared/blocks.md word for word (cores, closings,
   stage lines, background and no-text lines), a "what changed" section with the owner's words, B's palette, key
   colour and light rules kept; settle Act 3's low light against the stage line. Character lines in B's palette for
   the story's people (not the probe's sample thugs).
2. packets.ts + jobs.ts: B's recipe builds every kind from the packet; plates take the packet's stage line and a
   written scene (one light, one focal thing, 3 or 4 other things above the band or beside the figures). C's
   catalog output must stay byte-identical (its run is generating from it).
3. Print ten prompts of each kind; fix what misleads; tests for B.
4. 16 sheets: `pnpm art:catalog B`, batch sheets.json -j 3, judge each by eye, at most 4 attempts.

## Progress
- 14:30Z packet-B.md rewritten: cleared blocks word for word (checked by script against blocks.md: every
  block present except Act 3's stage line, whose light sentence is the ruling, and the relic frame, which
  takes its brief after it). What-changed section with the owner's words; palette, key colour, light rules
  kept; new rule "a figure reads against the band"; Character colours for the 16 sheet characters and the
  8 recurring people, in B's palette, no black or grey; enemies hold their main prop in the left (near) hand.
- Act 3 ruling: the sick light is one low source just out of frame at the lower left, below the feet,
  raking upward; Act 3's stage line says so in place of "the one light source ... sit above the band".
- Code: packets.ts packetB reads cores, closings (core + " " + closing), stage lines, relic frame,
  background and no-text lines, Character colours; Recipe gains `cleared` (stage line by act, relic
  frame), null for A, C, D. jobs.ts: plates on a cleared packet = stage line + scenes.ts scene + style;
  panels = panel frame + scene + core(act) + card closing; relics = relic frame + "Object:" + brief.
  scenes.ts: 27 plate scenes (one light, one focal, 3-4 others, floor) and 3 panel scenes.
  A, C, D prompts byte-identical before/after (HEAD code vs new code on the same briefs).
- 14:38Z another run rewrote subjects/ for B cleared (a0498507); dropped my card brief line (would have
  contradicted "one curl of steam"). Fixed withDetective's case-sensitive match ("The detective ..." got
  no look; reported by that run) with a test; B cards that show the detective pass his sheet (19 cards).
- Read 10+ prompts of each kind. Fixed: lights placed literally "at the upper left" (window/lantern lines
  said "high in the left wall"); scene places that named people ("teaches young men", "a young woman's
  room"); loft coats "like a forest of empty people" -> empty coats with no heads, hands or faces.
- Tests: tools/art 24/24; pnpm typecheck passes.
