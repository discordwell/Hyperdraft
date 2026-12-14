# T6 r1 p0 synthesis: notes

Lane: yard-trunk-lanes/only-skating/graphics. Scratch: yard-trunk-lanes/only-skating/scratch/T6/r1/p0/synthesis.

## 1. Start (2026-12-13)

- Read worker.md, the brief, run.json, late-notes (LN257 to LN274, LN281 to LN283; 21 rows), the three drafts'
  reports and the three judges' reports.
- All three judges rank draft-2 (ink and a hot rose) first, draft-1 (Arc Haze) second, draft-codex third.
- Judges' shared mends for draft-2: paint the places as plates in its panels' hand; the knights at fighting size;
  Attendants in silver ink, not bone; the key plate is a private pipeline (ask to harness); poses.json does not parse;
  story pictures composed into scenes/; Velvet's head cut at 2560 on the home; figures small at 2560.

## 2. Read and decided so far

- Read both painted drafts' documents, the judges, last-train's synthesis as the pattern, the art tools (catalog,
  packets, finals, check rules, record, screen.py).
- Pick: draft-2 as the base (three judges of three). Kept style id: `hot-rose`.
- The route: the art tool's own (tables.ts -> pnpm art:catalog -> codex_image.py batch -> pnpm art:finals). No
  private key plate (P13; two judges). Probe first: ask the image tool for the key ink (a slate-indigo, never black)
  in the core block itself. If it holds, every kept picture is asked again with the kept packet.
- Lines to carry: the first game's accepted (plates 6.55%, screens' hues 3.83, figure band 12.06% at 1024 and 10.71%
  at 2560), as the earlier games did; the harness's own fix text says a game with none carries them.
  draft-2 as drafted misses hues (1.59 to 2.71) and the band (14.7 to 20.7% at 1024). So: places painted in several
  inks (not one), calm in the band; figures with few inner lines.
- Grafts planned: draft-1's light plan as an inker's rim of bare paper, its knights as Act 1 foes at size (in
  draft-2's bell design), its scenes composed at both sizes; draft-codex's glance table of fifteen parties, its
  contact rule (wheels and soles), Velvet seated on the rail at home.

## 3. Painting (the art tool's route)

- Kept style id `hot-rose`. Written in the lane: packet-hot-rose.md, game.json art block, art/tables.ts (+tsconfig),
  style/poses.json, art-runs/.../style/hot-rose/compose/passes.py (splits the catalog's jobs by what each passes).
- Probe (scratch/probe): the image tool holds a slate key ink asked in the core block: 0.0% near-black on two
  figures (L* 26 to 28, C* 14 to 16). So no key-plate step. Every picture is painted again from the kept packet.
- Pass 1 (15): sheets, idles, 4 places, 3 relics, the dense plate. Set aside to rejected/hot-rose (3): sheet.player.r1
  (a pentagram star on the deck, burst-shaped scabs), char.brute.idle.r1 (paper hands and feet), char.attendant.idle.r1
  (a robot with no skull). Words mended in tables.ts and the packet; repainted; all three good.
- Pass 2 (22) running: poses, cards, 2 story pictures, the film-finish step beyond.
- Next: pnpm art:finals; compose (from draft-2's frame/zine/screens) with League Gothic and Courier Prime (shipped);
  screens 1 to 5, 6 and 7 one beyond, 8 beside (draft-1's Act 1 fight); scenes; references; gate; test; asks; report.
- Asks to file: T6-pose-lift (harness), T6-map-shut (harness). T2-party-mark already asks for a stop's party.

## 4. Done (2026-12-13)

- Painted: 53 generations, 37 kept (33 finals, 2 sheets, 2 steps beyond), 16 set aside in rejected/hot-rose. No call
  failed. Besides: 2 probes in scratch.
- Stage line moved to 0.62 (hero 0.30 to 0.62; foes 1.12 to 1.45 of her) so a plate and its chips fit over the hand on a
  4:3 screen. Plates repainted until the place stands above the figure band (stair r2, trench r2, dome r3, rail r5).
- Composed: screens 1 to 5 (kept, with masks), 6 and 7 (one step beyond each direction), 8 (draft-1's Act 1 fight,
  beside), scenes 1 and 2; all at 2560x1440 and 1024x768. compose/: frame.py, zine.py, screens.py, passes.py,
  refs.mts, test_style.py.
- References written by refs.mts: picked hot-rose n 18, chroma 15.8, strong 21.2%, floor 12.2%; screens' strong floor
  5.1%; scenes' hues 2.02; carried: plates 6.55%, screens 3.83 hues and 12.06%/10.71%, scenes; outline 23.7 / 17.5%.
- Gate: art.hue-spread pass (18), art.public-paths pass (193), art.vibrancy-and-busyness pass (22).
- Art check: finals PASS. Kept screens: 9 of 10 hold the screens line; 5-the-home at 1024x768 reads 13.2% against
  12.1%. Scenes 4 of 4 pass. The check prints STALE on the carried lines.
- test_style.py: 16 tests pass. belongs check exit 0. tsc -p games/only-skating/art clean.
- Asks filed: T6-pose-lift, T6-map-shut, T6-stale-anchors (harness); T6-belongs-giant (words); T6-finish-pick (owner).
- Late notes re-read before the report: 21 rows, unchanged (LN257 to LN274, LN281 to LN283).
- Not run: pnpm gfx and pnpm game (the stage's end runs them).
