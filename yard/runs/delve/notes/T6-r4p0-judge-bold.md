# T6 r4 p0 judge-bold: notes

- Lane: `yard-trunk-lanes/graphics`. Late notes read at start: LN1 to LN60 (LN60 added after launch; it is the codex draft's).
- Read the three reports. All three are built (voxel) treatments; none spent the image plan.
  - draft-1: 20 screens, 2 strengths (figures-*, built-*), 2560 and 1024.
  - draft-2: 10 screens, one strength (whole screen built), 2560 and 1024.
  - draft-codex: 30 screens, 2 strengths, three sizes.
- Next: open every screen at both sizes, read each document, run the art check on each screens folder.

## Eye pass (all 60 screens opened; codex's 1440 set by its contact sheet)

- draft-1 built-*: saturated flat faces, dark keyline, real block ground with a cut face, the course as blocks. Meadow: wolves violet on green/blue, moon. Caves: teal, pink-lilac crawlers, stair. Old Country: violet hall, green folk, King with gold crown fills the stage. Run: an isometric cut block of earth with house on top, tunnels, three rings, Harder + pay. Home: flat-on, Wren and Keld large. Reads as a block game at a glance. Lower third (earth under course) is dead grey-violet. Wren largest figure on screen, pick raised.
- draft-1 figures-*: flat drawn grounds; run is a flat grid; home is flat shapes. Clearly weaker; honest "asked step".
- draft-2: finer voxel grain (smaller cubes), brighter greens, pink Work, block-shaped tokens with 3D sides, cards white-faced with corner studs. Foes: stone heads with moss, purple serpents, green lamp-eater + King. Run: side cross-section with pack panel at 2560; home: house in hill, big. Most "toy diorama". Old Country strongest colour (violet floor, pink stubs, green King). One strength only. Cards on course overlap the plates (laid cards sit above course, clipping under Wren's plate). White halo outline on dim foes.
- draft-codex: pastel, muted; serif title; Wren unreadable (reads as two heads/blob); course is a text strip ("1 Lampstone"), not blocks; two strengths nearly identical (bevels only). Shaft is a flat grid of grey tiles. Calm, tasteful, timid. Lamp-eaters teal-green on violet is its one strong image.

## Measures (run by me, lane's yard folder)

- `pnpm yard art check` on each screens folder: all three PASS (draft-1 20 screens, weakest outline 15.8; draft-2 10 screens, weakest 22.0; codex 30 screens, weakest 20.0 with 14.0% under). The check wrote nothing in the lane (git status same before and after).
- measure.py (kind picture) on all 60 screens, mean strong colour / dull (muted+neutral) / chroma:
  - draft-1 built: 39.4% / 52.2% / 23.3 (caves 31%, run 20 to 24%)
  - draft-1 figures: 32.9% / 57.3% / 21.5
  - draft-2: 86.0% / 7.4% / 33.7 (least 74.9%)
  - codex built: 71.2% / 26.5% / 26.1 (shaft 30%, house 56%)
- So draft-1's decision 2 (muted cut faces and far walls) shows on screen: half of each screen is dull. draft-2 kept saturated ground and still holds 4.0 to 4.8 hues by giving each ground two inks.

## Looked at poses

- draft-1 sheets (player, villain): chunky, big cubes, clear poses; King massive.
- draft-2 finals strip: poses are lively (attack, contact, defeat) but the screens stage idle only; King 1.48.
- codex cast sheet: six poses for all five fighters; Wren's head reads as a jumble; the King is thin and is on no composed screen.

## Ranking (bold lens)

1. draft-2: commits to one strength, strongest colour, pays at the busy line.
2. draft-1: boldest figures (scale, grain, staged mid-blow, rendered course, 3D run) but averaged its colour down to pass the hue line.
3. draft-codex: two strengths that look the same; pastel; course as text; villain on no screen.
- Late notes re-read before writing the report: LN1 to LN60, no new row.

## Finished

- Report written: `run/results/T6/r4/p0/judge-bold.md`. Checked: draft-2's `placements.json` uses idle for every figure on every screen.
- Late notes at the last read: LN1 to LN60, no new row.
