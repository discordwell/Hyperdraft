# T6 r1 p0 fixer: notes

- Started 2026-12-19. Late notes read: 47 rows, LN2047 last.
- Lane: the graphics lane of pelagic. Five gate findings from the referee (1 Bottom ribs, 2 Carmine "her", 3 packet sentences, 4 whale on run page, 5 Bosun's brow).
- Baseline at fcad6837f+dirty: gate passes (3 checks); art check passes on final/lime-mat and its screens.
- Plan. F1: two Bottom plates, `bg.bottom.plain` (far ridge, before the turn's row) and `bg.bottom.ribs` (ribs, from it on; boss and nursery keep ribs); `bottomPlate(day)` reads the turn's row from the bible. F2: packet pronouns. F3: reword "nowhere else"; Agnes's wine into palette; the place table quotes what fights paint (`waterOf`, `water[act].ground`); reword "rows to add". F4: run-page whale moved into the run page's own scene, over the haze, dark. F5: drop Bosun's brow tube.
- Tests go in `yard/games/pelagic/art/` (the game loop runs its vitest config): skin.test.ts (eyes, plates, run whale) and packet.test.ts (pronouns, role colours, place colours).
- Done in code: F5 brow tube gone (fish.ts); F1 `plateKind`/`bonesOf`/`bottomPlate` + `ridge()` in places.ts, `bg.bottom.ribs` job in page.ts, theatre reads `plateKind`; F4 whale moved from screens.ts scenery into runpage.ts's scene (dark violet `#3a3150`, mist .88), `place()` names its root; F3 palette `water` holds what fights paint (+`ground`, `cardWater`, `p.cloak`), places read them; packet mended (pronouns, tables, the two plates, run whale, "rows to add").
- Tests: yard/games/pelagic/art/{skin,packet}.test.ts (8), each mend's test seen failing with the mend undone and passing with it. art/tsconfig.json typechecks them.
- Next: full render, art checks, gate, distance; then packet numbers.
- Full render 1: fight-bottom at 2560 led by violet (30.2 vs lime 29.9) with the ribs gone. Mend: the ridge plate's lit pool spreads wider (one lime wash, places.ts plain()); lime leads all 18 again (31 to 48%). Hues now 4.26 to 5.68 (fight-bottom 2560 the least); packet updated. Distance unchanged: 0.55 all, 0.41 nearest (Glim). Gate passes; art checks pass on finals (57 pictures, 4 plates) and screens.
- renders.json recorded my `--work` flag in its command; rendering once more with TMPDIR at my scratch so the command reads as the packet's one command.
- `pnpm gfx --game pelagic` cannot run: game.json names no client yet (T7's). The game loop's table steps pick up art/ (vitest + tsc), both pass.
- Final render with a clean command; gate, art checks and distance unchanged from render 2. Packet lightness line set to 52 to 69 (the run page reads 52.3). Report written: run/results/T6/r1/p0/fixer.md. Late notes at the last read: 47 rows, LN2047 last.
