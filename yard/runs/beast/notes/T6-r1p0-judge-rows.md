# T6 r1 p0 judge-rows: notes

Seat: the judge whose lens is the owner's rows this brief names (L13-style; L139, P7, P13, P17) and the stage's
checks (art.hue-spread, art.vibrancy-and-busyness). Scratch: the session scratchpad's `beast-T6-r1-judge-rows` (LN16).

## 2026-12-10, start

- Late notes read: LN6 to LN16. LN16 is new since the brief (placed T6): scratch folder by seat, gate with --runs,
  no lasting process, painted or built with its reason. LN12 (send-up, licence) is the lines the drafts are held to.
- Lane: the graphics lane, branch yard/beast/T6; three drafts, all uncommitted, each in its own two or three paths.
- Read the three seat reports. Next: targets, the art check on each draft, every screen at both sizes, the documents.

## Measures taken (late notes read again: LN6 to LN16, no new row)

- `pnpm yard art check` on the three finals folders, one run: red plus orange 0.2% / 1.4% / 0.0% against the
  references' 12.5%, all pass; dominant cyan / magenta / blue, "they differ"; chroma 18.6 / 15.0 / 25.9, all inside
  the references' band; strong colour 42.6% / 23.0% / 77.0%; busiest plate's band 5.1% / 5.7% / 7.6%. Vibrancy and
  busyness undecided for all (no picked style, no accepted screens). Output in the scratch folder, finals.txt.
- The art check prints no per-screen number while undecided, so I ran tools/art/check/screen.py on all 30 screens
  with each draft's masks (scratch: screens.jsonl). Figure band, fights: draft-1 14.3% to 20.8%; draft-2 8.3% to
  11.0%; draft-codex 9.3% to 13.0%. Weakest outline: draft-1 21.2 (14% under); draft-2 14.1 and 15.6 (25%, 26% under,
  the caged moth); draft-codex 20.7 (0% under).
- Screens opened so far: all ten of draft-1, all ten of draft-2.
  - draft-1: white sticker rim round every figure; teal on teal, one family of hue a screen; lemon reads small.
    A status chip sits on a card at 2560 (fight_act2). Card text unreadable at 1024.
  - draft-2: plum Beast on green is the strongest figure and ground split of the three; horns and shag are near a
    well-known film monster; lower 45% of a fight is a dark green panel; home shows six buttons.

## All 30 screens opened; rows checked (late notes read again: LN6 to LN16, no new row)

- draft-codex screens: one blue family, cast and ground alike; the Beast reads as a lumpy bear, the moth does not
  read; the guard and the Porter read as a brick-toy figure; no caged foe in any fight; a door-swing line runs
  through a room's caption on the fire plan; the fire plan is near grey (chroma 4.3 and 4.6).
- Contact sheets opened: draft-1 cast, enemies, things, intro panel; draft-2 contact.final; draft-codex both.
- Beside the first game's accepted lines (references/four-dollars.json, `accepted`): plates' band at most 6.55%;
  screens' band at most 12.06% at 1024 and 10.71% at 2560; hues held at least 3.83. No screen of any draft holds
  3.83 hues (best: draft-2's Offices, 3.34 and 3.03). Draft-1's fights are over the band at both sizes.
- measure.py on every figure (scratch: figures.jsonl): inner edges, median: draft-1 35.2%, draft-2 27.4%,
  draft-codex 24.0%. Draft-2's Beast is 43.5% neutral (the grey suit); its Porter 69.1% neutral, led by orange 7.6%.
- Draft-2's lower panel: about 40% of a fight, L* median 24.1 (the near-black line is L* under 20), chroma 11.1.
- belongs.py check: draft-1 exit 1 (8 hits), draft-2 exit 1 (12 hits), draft-codex exit 0. Every hit is in a draft's
  own table of what it holds off, or names a reference in the measures; the check spares only a section headed
  "Belongs to one work", which is draft-codex's heading. Draft-2's table does not list comedy-29, and its Beast
  (two short horns, shaggy, broad) is the nearest of the three to that film's lead.
- P13: all three make pictures only through yard/tools/art (codex_image.py, art:build) and measure with
  measure.py and screen.py. Draft-2's sprites.py recolours figures after the matte: a step outside the tools.
- LN16: lane holds only the three drafts' paths; no beast verdict file; no image or build process left running.
- Gate with --runs in the scratch folder: both checks examined 0, "beast has no art run on disk".
- Rank: draft-2, draft-1, draft-codex. The checks split two and two between draft-2 and draft-1; what decides is
  that draft-2's faults are fills, a panel and a pair of horns, and draft-1's are its fur and its one hue family.

## Finish (late notes read last: LN6 to LN16, eleven rows, no new row)

- Report written: run/results/T6/r1/p0/judge-rows.md. Rank draft-2, draft-1, draft-codex.
- Confirmed in tools/art/check/rules.ts: the screens rule holds a screen to the least hues of the accepted screens
  and to their busiest figure band at the same width. So the kept style's accepted screens set both lines.
- Scratch (finals.txt, screens.jsonl, figures.jsonl, the gate's verdict) stays in the seat's scratch folder. Nothing
  written in the lane. No process started that outlives the seat.
