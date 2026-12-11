# T7 r9 p0: unit-3-pages, notes

- 2026-12-11 start. Lane: yard-trunk-lanes/words (yard/). Paths: client/views.tsx, client/grid.tsx, client/bar.tsx, client/test/pages.test.tsx.
- Late notes read at start: LN1 to LN111.
- Read: architect report, shape.tsx, my 4 files, recipe, harder-way check, fight-pay.ts, voxel packet 3-8, story 1/6/8, VOICE.md, WORDS.md.
- Plate bg.run.section has a tunnel and faces baked in, in perspective. Plan: the run page draws a crop of the plate (house to the face's foot) and an opaque window over its cut face, aligned to the plate's shaft (x 845) and cube size (72 px a row at 6 rows), holding the live grid: 5 layer columns + 1 shut column each side. Checked with a PIL mock in scratch.
- Probe (scratch probe/boards2.ts, greedy bot, 24 seeds, 176 board pages): never one way alone (0 of 176), 2-3 ways each, the elite beside a plain way on 153. So no one-choice ask is filed.
- Elites' payWords on the pack: [] for The Ice Cave, The Thing in the Lake; ["The shield-bearer's shield"] for The Shield-bearer (act 3). Bosses [].
- Bar inks: kept r7's tokens (the look unit owns the skin; rendered.test checks the strings). Report it.
- Built: grid.tsx (RunSection, sectionFit, SECTION, shut faces, Wren's cell, the harder way's data-way/Harder/pays, King's Folk plural, pays from fight-pay.ts), views.tsx (Run over RunSection; relics by ThingOffer; ENDING words of The King Below), bar.tsx (metalInk -> --game-metal-<tier name>, the look unit's skin METAL).
- pages.test.tsx: 17 pass. Regression tests shown red without their fixes: King's Folk plural; the harder way's words joined ("HarderThe ...").
- Filed ask T7-pay-title (harness): harder-way strips the lead's title from a way's words, so "The shield-bearer's shield" on The Shield-bearer is never read as drawn.
- rendered.test (fight unit's) "fills each metal's nugget" expects the print's tokens: the integrator moves it to var(--game-metal-bluesilver) / -roots-metal.
- Cells now drawn in the run section's own strata inks (skin.tsx RUN: open, shut, dug), GAP 3 in the key ink, so the window reads as the plate's face cut open. Open ways z-index 1 so "Harder" and its pays hang over the next row. PIL mock (scratch mock-real-1024.png) reads as the house, the shaft, Wren, three ringed ways and shut rock.
- 17 tests pass; tsc clean on my files (client and test projects). Writing the report next.
- Report written; late notes read again at the end: LN1 to LN111, no new rows.
