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
- 14:42:36Z sheets batch 1 started: codex_image.py batch catalog/B/sheets.json -j 3 (16 jobs), log catalog/B/sheets1.log
- review.py: a plate whose prompt carries "Stage layout" is composed whole at 1440 wide, heads 40%, feet
  82% (detective x 0.17, enemies 0.62/0.77/0.92), and reports band_lum (rows 38-82%) and
  behind_heads_p95 (rows 38-60% at each slot). Tried on copies of the probe's alley and office: figures
  stand as in the owner's composed screens (office band_lum 33, behind_heads_p95 77).
- sheet big_sal: APPROVED attempt 1 (huge, jowled; camel coat draped as a cape, sleeves empty; chocolate
  three-piece, red tie, gold watch chain, rings; cream fedora; three views one scale, faces left).
- sheet augie: APPROVED attempt 1 (tape on the left knuckles only: screen-right hand in front, far hand in
  3/4, bare right hand in profile; brass button top of the right-front row, brown below; crushed dark-brown
  fedora; open oversized tan coat; loosened red tie; stoop, long arms; blue-violet stubble; faces right.
  Coat textured, as the probe predicted, no more than the probe's kept sheet).
- sheet butler: APPROVED attempt 1 (tall, thin, white hair, umber-rust tailcoat, cream front and waistcoat,
  white gloves, silver tray of papers in both hands; faces left). Bow tie came umber, the line says cream.
- sheet chorister: APPROVED attempt 1 (Act 3 pastels: bone surplice, plum cassock, corpse-pink skin, mauve
  hymnal with ochre edges, singing; faces left). Hymnal at chin height, not "high".
- sheet goon: APPROVED attempt 1 (ultramarine flat cap, cream collarless shirt, sleeves rolled, red braces,
  umber trousers, fists on hips, wide stance; faces left).
- sheet jungle_buzzard: APPROVED attempt 1 (crouched, long beard, wild hair, rags tan/orange/teal, oxblood
  blanket, broken brown bottle in the left hand; faces left; tool chose 1774x887). Trousers a muted
  umber-taupe; ragged edges are the subject.
- sheet mack: APPROVED attempt 1 (slicked dark hair with a shine, oxblood double-breasted cream pinstripe,
  yellow tie, two-tone shoes, open razor low in the left hand in all three views; faces left).
- sheet mugger: APPROVED attempt 1 (oxblood knit cap, heavy brow, flattened nose, stubble, teal jacket over
  cream undershirt, umber trousers rolled at the ankle, hunched, pipe raised high in the left hand, pipe
  cool blue-violet; faces left).
- sheet nightbird: APPROVED attempt 1 (adult; plum cloche, auburn bob, red lips, russet fox stole with head,
  red coat closed to the throat and belted, cigarette high in the left hand, no smoke, cream clutch low in
  the right; faces left).
- sheet professor: APPROVED attempt 1 (frail, bent, white hair and whiskers, wire spectacles, plum
  mortarboard, yellow tassel, faded scarlet gown with moth holes, umber suit, wing collar, pointer raised;
  faces left).
- sheet pickpocket attempt 1: REJECT for consistency, not looks. Cap, long orange coat, teal scarf, reach
  with the watch all right; but the 3/4 view (the one poses use) reaches with his far (right) arm while the
  line says left. Amend: "One arm reaches ... his other hand is in his coat pocket" (no hand pinned).
- sheet peacoat attempt 1: REJECT for consistency. Laughing giant, blue pea coat open, cream roll-neck and
  bell-bottoms, red watch cap all right; buttons came silver, line says brass (the core's grey-metal
  sentence ends "never brass, copper or gold", which seems to pull a named brass detail cool). Amend:
  "with big round buttons" (no metal named).
- 14:48:15Z batch 1 done: 16 ok, 0 failed (catalog/B/sheets1.log). Approved 14; pickpocket and peacoat moved to rejected/B (log.md). Batch 2: the two, lines amended.
- sheet ragman: APPROVED attempt 1 (heap of fifty coats, wider than tall, sly stubbled face, umber cap,
  oxblood ledger chained to the left wrist, hook pole in the right hand; faces left; 1774x887).
- sheet ragpicker: APPROVED attempt 1 (huge patched cream sack above his head, patched orange coat, umber
  cap, rag-wrapped boots, hook pole in the left hand; faces left).
- sheet sewer_rat: APPROVED attempt 1 (fat, low and wide, umber fur in clumps with a cream shine, pink belly,
  feet and tail; faces left; 2172x724).
- sheet yard_bull: APPROVED attempt 1 (mustard oilskin slicker, ultramarine peaked cap, brass lantern with
  amber glass, no glow, in the left hand, club in the right; faces left).
- Batch 2 (sheets2.log): 2 ok, 14 skipped. pickpocket: APPROVED attempt 2 (same reach in front and 3/4,
  watch, cap, orange coat, teal scarf). peacoat: APPROVED attempt 2 (big round buttons, laughing giant).
- Result: 16 of 16 sheets approved in art-runs/yard-noir/raw/B/sheet.<id>.png (where the jobs' refs point),
  18 generations, 0 failed calls; every sidecar prompt equals the catalog's prompt of record. Contact sheet:
  art-runs/yard-noir/review/B/sheets.png. Rejects and reasons: art-runs/yard-noir/rejected/B/log.md.
- Rule added to packet B's Character colours: where the hand does not matter, a line names none; a metal
  that must read warm is not called brass beside the core's "never brass, copper or gold".
