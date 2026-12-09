# T6 r3 p0 referee: notes

- Start. Read worker.md, the brief, late-notes (LN1 to LN18), revise.md of r3, verdicts/T6.json.
- Lane: yard-trunk-lanes/graphics.
- Read r3 revise.md, r2 referee.md, packet.md (whole), asks.jsonl (T6 rows), ledger rows on art.
- Owner rows to hold: L13-style, L37/P14, L38, L39, L57, L58, L74, L138, B5.14-skin, B5.14-rarity-shown, LN1-5, LN12, LN17. Maintainer rows placed here: LN9, LN15, LN16 (1-6), LN18. Carried: L139, P7, P13, P17, LN4.
- Late notes re-read at this append: LN1 to LN18, no new row.
- Next: open the screens; run gate, art check, measure_screens, tests, pull --check; own probes.
- Ran in lane (tree unchanged after): gate with --runs scratch: both pass (examined 20, 23). art check PASS (ro 1.3%, chroma 29.2, strong 70.9% over floor 65.7%, busiest plate 2.9%). keep.py --check ok. pull.py --check exit 0. test_screens.py all pass. refs.mts rebuild byte-identical. partial-read plant test passes.
- Own probe (measure.py direct): my numbers match revise's table. Noon 1440: 10.41% picked, 10.52% further vs 10.55 flat line (under by 0.03-0.14). 1024: Salt 10.61/11.07, Noon 11.63/11.58: over flat 10.55, under width line 12.06. Anchors re-measured from first game's files: 10.55/11.22/12.06 reproduce; hues 5.74/3.83/5.38; chroma 40-41.
- Row out (my grey box): Fell 4.37/4.26, Salt 4.24/3.88, Noon 4.15/4.44: all over 3.83.
- Step further: mean dE Fell 6.7, Salt 6.6, Noon 4.2, run 0.9, home 1.0. FINDING: figures are redrawn but not stronger: figure-mask chroma Fell 29.7->30.7, Salt 23.3->21.9, Noon 33.9->33.6. pulls/measure.json: stone 30.1->29.6 (strong 86%->65%), eel 21.6->19.9, wren 29.2->29.6, stowe 31.6->33.5, hungry 37.3->41.0. Gain is on walls.
- By eye: final/print holds two finishes: calm flat idles vs round 1 hatched attack/contact/hit (Wren and Stowe change proportion, coat, pick handle between idle and attack). Calm risen stone: rime and lichen edges stair-stepped (packet 10 item 8 names the risk; revise says smooth). Keld holds tongs (hinge visible). Caged sun still reads as a gunsight. Run: unlit cells blank.
- Story: home is "plank house, bare boards" in story 6.2; drawn as slate blocks (LN16 (1) rules the home raised in blocks). Noon Hall ground in story 5.2 is violet gem-rock; drawn white stone with violet corners (LN16 (2) rules it).
- Prompt scan: 138 prompt strings in 80 json files (pulls, probe, draft-1): no banned or game-pulling word.
- Late notes re-read at this append: LN1 to LN18, no new row.
- Pinned tests: in lane references.test 3 fail, catalog.test 2 fail, stop story.test 1 fail; all pass on trunk (trunk game.json names no art). pnpm game runs them; T6's end runs pnpm gfx (lanes.ts defaultLoop graphics), so T6 can end, the next pnpm game stage (T3) would be refused. Harness ask T6-pinned-tests open.
- Each fight composed at 1920x1080 (accepted screens' own size): 8.6 to 9.97%, under flat 10.55.
- Report written: results/T6/r3/p0/referee.md. Findings F1 two finishes (2), F2 further figures no stronger (2), F3 stone's stepped patches (2). No row contradicted.
- Late notes re-read before finishing: LN1 to LN18, no new row. Lane tree same as found.
