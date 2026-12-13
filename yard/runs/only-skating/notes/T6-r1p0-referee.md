# T6 r1 p0 referee: notes

Lane: yard-trunk-lanes/only-skating/graphics. Scratch: yard-trunk-lanes/only-skating/scratch/T6/r1/p0/referee.

## 1. Start (2026-12-13)

- Read worker.md, the brief, run.json, late-notes (LN257 to LN274, LN281 to LN283; 21 rows), the synthesis and its notes.
- Next: the lane's packet, tables, game.json, poses, references, catalog prompts, pictures, screens; the gate; the story's light.

## 2. Read and seen so far

- Read the packet, art tables, pose plan, references.json (top blocks), game.json (art: run, style hot-rose, references, table: ok), the story's 5.2, 3.2, 6.1, 6.4, 8.1 and "light and dark of each place".
- Opened kept screens 1 to 5 and 6, 7, 8 at 2560 wide.
- Candidate findings:
  - No dark: the story's dark (deep stone between lamps, black marble, a black gothic city; the trench floor) is not on the fight plates; Act 2's trench floor is the palest thing on its plate. References' black: mean 32%, p10 9%; kept cast 0.2%. LN258 partly.
  - Kept style reads as neither direction: screen 6 (dense) is the eighties, screen 7 the film; screens 1 to 5 are a calm flat modern cartoon. LN267's rule says the finish IS the film's; LN271's rule says the eighties is a candidate shown beside. Synthesis inverted; ask T6-finish-pick is filed. Deliberate reading.
  - Violet: story gives violet to the naves' windows and says the gods have no colours of their own; kept gives violet to the gods, lemon to windows. Deliberate reading.
  - Lemon and verdigris are not the story's; brass barred. Deliberate reading (hue line).
  - Run page: a node lattice under a strip of toy houses; no spot shapes; Scuff is a stick figure. B5.27 partly.
  - Attendants read as bone skeletons in bellhop coats at screen size: check at full size.
  - belongs look-12 (acid lemon + black + pink + cut type) and look-14 (grey manor + one hot magenta on a coat) are not in the packet's list.
- Next: gate, art check, test_style, belongs check, prompts grep, finals at size, 1024 screens, scenes, cards.

## 3. Measured and probed

- Gate in the lane: art.hue-spread pass (18), art.public-paths pass (193), art.vibrancy-and-busyness pass (22).
- Art check on final/hot-rose: PASS; prints near-black 0.2% against the references' 32.2%, deciding nothing.
- Art check on style/hot-rose/screens: same numbers as the synthesis; home at 1024 reads 13.2% against 12.1%; 6, 7, 8 fail by design.
- test_style.py 16 pass (my run left a __pycache__ in compose/, which I removed; lane status as before). tsc clean.
- belongs check: exit 0 on packet, tables, jobs, compose .py; exit 1 on compose/refs.mts line 120 (the company's name in the named quote).
- references.json: summary and covers equal the harness's research file; picked.screens and scenes hashes match the files; accepted is the first game's, carried.
- Lightness with measure.py's own L_mean: kept fights 70.8 to 77.6; references mean 38.7, median 39.5, p90 62.6. Screen 6 60.6, 7 46.0, 8 40.4. Plates' ground L 75 to 84; tops 12.9% to 29.3% key ink (L<35, my cut).
- Probe 1 (scratch/probe): ground darkened to mid slate, nothing else: hues and band hold, every figure loses its outline (weakest 7.2 against 23.7). So the slate key ink forces a pale ground.
- Probe 2 (scratch/probe2): same ground with a paper keyline round each figure: outline weakest 46.2, hues unchanged, band up 1 to 2 points; screen 1 at 1024 reads 12.1% against 12.1% and is flagged. Plate numbers and pile labels vanish on the dark ground.
- Seen: all figures at size, cards, relics, scenes, run page at both sizes, draft-2's run page and Act 1 fight, four first paintings set aside.
- Run page: no spot shapes (packet says there are), houses for a skyline, her note runs under the strip and her mark, "the Holy Stair" crossed by her line.
- Attendants and lord: bone-white skull with a stitched seam; metal reads only at the ankles.
- Levy: on no kept fight screen (screen 6 only).
- Late notes re-read before the report: 21 rows, unchanged.

## 4. Done (2026-12-13)

- Report written: run/results/T6/r1/p0/referee.md. Seven findings (worst 3, 2, 2, 2, 2, 1, 1), ten readings for the owner, sixteen rows, no row contradicted.
- No ask filed: the owner's question is finding 2, for the fixer to reword in T6-finish-pick.
- Late notes at the last read: 21 rows, LN257 to LN274 and LN281 to LN283.
- Lane left as found (git status the same four untracked paths and game.json).
