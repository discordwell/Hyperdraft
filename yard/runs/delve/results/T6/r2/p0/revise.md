# T6 r2 p0: revise

Stage T6 (style) of `delve` (*The Buried Sun*), round 2. I revised round 1's kept style, the print, on the
maintainer's rulings (LN16) and the referee's findings F1 to F6. Work is in the graphics lane
(`yard-trunk-lanes/graphics`), uncommitted. Paths are from that lane's root unless they start with `run/`.

**In one line.** The world is now drawn in blocks, each place in its own hue, and every composed screen is measured:
all twenty screens clear the hue line, the Fell fight and the run clear the busyness line, and the Salt and Noon Hall
fights do not.

## What changed, and why

| Ruling or finding | What changed | Where |
|---|---|---|
| LN16 (1): the world is made of blocks | A block kit in the print's finish: each block a carved face seen straight on, its material read by its mark (slate, bluesilver, lampstone, salt, crust, salt-iron, gem-rock, roots-metal). Fight grounds are fields of blocks with a room dug out block by block; the run is a dig grid with Wren's tunnel as blocks taken out; the home is raised in blocks; a drystone wall and lampstone set down are stacked blocks; the ladder reads by the block on a shelf by the forge. Creatures and people are unchanged | `art-runs/yard-delve/style/packet/scripts/kit.py`, `screens.py` |
| LN16 (1): show them | Five screens (three fights, the run, the home) at 1440x900 and 1024x768, at two strengths. The three kept grounds in `final/print` are now the block grounds | `style/packet/screens/{picked,further}/`; `final/print/bg.*.ground.png` via `style/synthesis/scripts/keep.py` |
| LN16 (2): more than one hue on a screen | Grounds are printed in calm inks (CIELAB C* under 20), so strong colour sits on the things. The Fell is night blue with its dark in violet and heather in rose; the Salt is cyan with sea-green crust and madder salt-iron; the Noon Hall is white stone with violet only at its corners and gold at the caged sun. Rose marks danger: the strike glyph, an enemy's health, the noise, a fight on the map | `kit.py`; packet sections 1 to 3 |
| LN16 (2): print each screen's hue spread beside the first game's accepted screens | Every screen is measured with measure.py's own measure, beside B cleared's three composed fights (the owner's "that's fine"): 3.83 to 5.74 hues | `style/packet/scripts/measure_screens.py`, `screen_measure.py`; `style/packet/measure/screens.md`, `anchors.json` |
| LN16 (3), F3: busyness on composed fights, carved ground in place | Measured on every fight at both sizes and strengths, held to the accepted screens' 10.55% | the same |
| LN16 (4), F5: the furniture is a placeholder | No cost seal, no energy, no piles, no End turn; five card faces laid flat as frame specimens; every fight's caption says the turn is T3's | `screens.py` (`card_row`, `CAPTIONS`); packet section 7 |
| LN16 (5), F2: no third treatment | Not made. The stop page says two treatments were made and both are cool, and shows the print as picked, the print one step further in colour, and the tabletop beside them. Packet section 9 gives both treatments' hue numbers (one cool family); section 13 says what the step further is | `run/stops/1/look/`, `run/stops/1/look.json` (written by `style/packet/scripts/stop_look.py`) |
| LN16 (6), F1: the art check passes a partly read batch | Filed with a plant and a regression test that fails today | ask `T6-partial`; `art-runs/yard-delve/plants/partial-read/` |
| LN16 (6), F6: the finals stand-in | Filed | ask `T6-finals` |
| LN16 (6): T6-poses | Already open to the harness from round 1; unchanged | `run/asks.jsonl` |
| F4: L139 at the judgment seats | Filed | ask `T6-strongest` |
| The art check reads no composed screen | Filed: record the two screen anchors and read a kind "screen" | ask `T6-screens` |

## The composed screens

Lines from the first game's accepted screens: at least 3.83 hues (their least); a fight's figure band at most 10.55%
edges (their most). Cells are hues, the lead band of the strong colour, and the figure band's edges. Bold is over the
line.

| Screen | as picked, 1440x900 | as picked, 1024x768 | further, 1440x900 | further, 1024x768 |
|---|---|---|---|---|
| Fell fight | 4.40, blue, 9.9% | 4.44, blue, 10.4% | 4.79, emerald, 9.9% | 4.81, blue, 10.5% |
| Salt fight | 4.42, cyan, **11.9%** | 4.44, cyan, **13.8%** | 3.86, cyan, **11.9%** | 3.85, cyan, **13.8%** |
| Noon Hall fight | 4.40, violet, **14.7%** | 3.96, violet, **18.4%** | 4.78, violet, **14.7%** | 4.28, violet, **18.4%** |
| The run | 4.55, blue | 4.50, blue | 4.86, blue | 4.75, blue |
| The home | 4.19, emerald | 4.36, emerald | 4.22, azure | 4.45, azure |

- Round 1's screens held 2.0 to 2.9 hues. Red plus orange is at most 0.2% of any screen.
- The places differ in dominant hue: blue, cyan, violet.
- Every lit figure loses at most 1.8% of its outline. The arrival past the light loses 0.1% with the moonlight rim.
- On every fight the ground and furniture carry about 5% of the band's edges. The figures carry the rest: 4.4% on the
  Fell, 6.2% on the Salt, about 9.5% on the Noon Hall's white.
- A probe pulled the heat-hungry and Stowe again with a "few cut-lines" closing. It cut the heat-hungry's interior edge
  share from 25.8% to 16.2%, Stowe's only from 49.8% to 46.8%, and the Noon fight from 14.7% to 12.8%. Stowe's coat
  carries its edges in hatching and the paper's grain. The probe pictures are not kept (`style/packet/probe/`,
  `measure.json`).

## Verified

- `python3 style/packet/scripts/screens.py` rebuilds all twenty screens, the masks and the bare grounds.
  `measure_screens.py` writes the table above. It exits 1, listing the eight busyness faults.
- `pnpm yard art check art-runs/yard-delve/final/print --game delve --refs docs/yard/delve/style/references.json
  --parts hue,vibrancy,busyness` prints PASS. Readings: red plus orange 1.2%; chroma 28.3 inside 11.7 to 33.7; strong
  colour 72.2% over the 66.7% floor; busiest block ground 3.6% against 6.55%.
- `python3 style/synthesis/scripts/keep.py --check`: "final/print matches the table".
- `node art-runs/yard-delve/style/synthesis/scripts/refs.mts --out <scratchpad>` produces a file byte-identical to
  `docs/yard/delve/style/references.json`. The references are unchanged.
- `pnpm yard check --stage T6 --game delve --runs <scratchpad>` fails both checks: "examined 0", because the
  harness has not recorded `references/delve.json` (ask `T6-refs`). Nothing in this lane can change that.
- `python3 art-runs/yard-delve/plants/partial-read/test_partial_read.py` fails as it should today: the art check
  prints PASS and exits 0 on a batch where it read 2 of 8 pictures.
- `npx vitest run` in `yard/tools/art/check`: 14 pass, 10 skipped.
- I rendered the stop page from a scratch copy of the run (`pnpm yard stop 1 --game delve --runs <scratchpad>`).
  It embeds all 15 pictures with their captions and measures.
- I opened every screen at both strengths. No new sidecar holds a home-directory path: the probe's two were rewritten
  to `~/`.

## Decisions the owner would have been asked

1. **The hue line is the least of the accepted screens (3.83), not their mean (4.98).** It is the lowest spread the
   owner accepted. No screen reaches the mean; the highest is 4.86. To overrule: change `hues_min` to `hues_mean` in
   `measure_screens.py`'s check and rerun it.
2. **The accepted screens are B cleared's three composed fights**, the only composed screens the owner answered. To
   overrule: point `measure_screens.py --anchors` at other screens.
3. **Grounds are calm and strong colour sits on the things.** This is my reading of "every thing in its own strong
   colour". The screens' mean chroma is lower than round 1's (13 to 27 against 13 to 29), and the hue count is higher.
   To overrule: raise the ground inks' C* in `kit.py` `_grounds()` and remeasure.
4. **Rose is the warm accent, and it means danger.** It marks an enemy's health, the strike glyph, the noise, a fight
   on the map, plus heather and salt-iron. To overrule: change those ink names in `screens.py`.
5. **"One step further" moves the drawn parts only.** Their inks are at 1.4 times chroma, lights at 1.16, and the
   stamps are filled in rose. The pictures stay as picked, because no tool changes a generated picture's pixels. If the
   owner picks it, batch 1 drops the "soft and a little chalky" sentence (packet section 13). To overrule: change
   `STRENGTHS` in `kit.py`.
6. **The Noon Hall's back wall is in running bond**, as a built hall, and its caged sun hangs high, out of the
   figures' band. The Fell and the Salt keep the dig grid.
7. **The stop look is written into `run/stops/1/`.** LN16 (5) asks the stop page to say it, and the page reads only
   that folder. To overrule: delete `run/stops/1/look*`.
8. **The busyness faults are left open rather than met by shrinking the cast.** Smaller figures and calmer furniture
   gained under a point. The probe shows the cause is in the pictures, and the pictures are G1's.

## Late notes

LN1 to LN16, as the file stood at my last read.

| Row | Status | How |
|---|---|---|
| LN1 | taken | The pictures, measures and checks went through the harness's tools only: `codex_image.py` for the probe, `measure.py` and `pnpm yard art check` for every number. `keep.py` stands in for finals (ask `T6-finals`). |
| LN2 | taken | The turn's furniture is removed and captioned as T3's placeholder. |
| LN3 | not mine | It is T3's mechanic. The style adds no rule. |
| LN4 | taken | The world is now a block world, drawn in the print's own way (LN16 (1)). |
| LN5 | not mine | It is Four Dollars' animation. The pose plan in packet section 8 is unchanged. |
| LN6 | not mine | It is T1's research. |
| LN7 | taken | New names (heather, salt-iron, roots-metal, drystone wall) were checked against "Belongs to one game". The blocks avoid the founder's textures, grass top, isometric cube, crack overlay, aimed outline and cyan tier. |
| LN8 | not mine | It is T2's story. The run is still the story's dug layer. |
| LN9 | taken | Each place's colour comes from its sky, water, stone and light. Red plus orange is printed for every screen, at most 0.2%, and near-black is printed too. Terrain and blocks are drawn in code. No creature is built from boxes. The probe prompts carry none of the banned words. |
| LN10 | not mine | It is T3's. The row is left free for a bench. |
| LN11 | not mine | It is T1's. |
| LN12 | taken | No new identifier carries the title or the hook. |
| LN13 | not mine | It is T2's. |
| LN14 | not mine | It is T2's. Its lights and built things (lampstone, a drystone wall, no flame) are drawn as the story names them. |
| LN15 | taken | The treatment's screens are rebuilt and measured. The kept style, the references file and `game.json` are unchanged. |
| LN16 | taken | All six rulings, as in the first table. |

## Done, and open

**Done.**

- Drew the world in blocks for the three fights, the run and the home, and kept the block grounds in `final/print`.
- Gave each place its own hue, and measured all twenty composed screens beside the first game's accepted screens. All
  twenty pass the hue line.
- Removed the turn's furniture and captioned it as T3's.
- Wrote the stop page's look: the print at two strengths, with the tabletop beside it.
- Amended the packet.
- Filed four asks. One carries a plant and a regression test.
- Probed the busyness fix with two pictures.

**Open, worst first:**

1. The Salt and Noon Hall fights are over the busyness line at both strengths and sizes: Noon 14.7% and 18.4%, Salt
   11.9% and 13.8%, against 10.55%. The figures' own cut-lines and grain cause it. The probe closing helps creatures
   but not Stowe. Fixing it belongs to batch 1's prompts.
2. The T6 gate fails until the harness records `references/delve.json` (`T6-refs`).
3. The art check passes partly read batches (`T6-partial`, with its failing test).
4. The art check reads no composed screen (`T6-screens`).
5. Finals for a second game (`T6-finals`), poses (`T6-poses`), the plant (`T6-plant`) and the outline reading
   (`T6-outline`) wait on the harness.
6. L139: judgment seats run on the session's model (`T6-strongest`).
7. Keld still holds a spanner. The tongs clause is untested.
8. The 1024x768 screens read busier than the 1440x900 ones, because the art check scales them up to 1920x1080.
