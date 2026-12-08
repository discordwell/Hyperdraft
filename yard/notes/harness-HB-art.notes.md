# HB-art notes (the art tools: screens, outline, finals, jobs and catalog)

Builder's progress log. The record for the graphics lane is harness-HB-art.md.

## 2026-12-08 start

- No notes file before: fresh start. Branch yard-hb, worktree clean at 7a6a062c.
- Read: asks T6-outline, T6-screens, T6-widths, T6-finals (open), the HA2 check record and HA2's builder notes
  section 7. Packages/core is out of bounds (the manifest's art is { run, style, references, table }), so a game's
  finals table is read from the game's own folder, not a new manifest key.

## 1 and 2. Composed screens, widths, outlines (done, tests green)

- tools/art/check/screen.py: a composed screen measured whole with measure.py's own functions (imported; measure.py
  unchanged, so no game's references go stale). Hues held (exp entropy of saturated band shares), plate edges, the read
  width (cover scale as a 16:9 width), the band again at each width asked, and per figure of `masks/<file>` the outline
  (draft-2's measure: 4 px rings, 9 px means, median and share under 10).
- Proof: on the first game's three accepted screens it reads exactly anchors.json's numbers (hues 5.74, 3.83, 5.38;
  band 10.55/9.83/9.90 at 1920, 11.22/10.49/10.57 at 1440, 12.06/11.29/11.44 at 1024).
- Measured at own size instead (no upscale), the same accepted screen reads 10.6% at 1920, 13.0% at 1440, 16.2% at 1024:
  a narrower screen reads busier either way, so anchors are recorded per width (the ship grid's 1024, 1280, 1440, 1920,
  2560). A screen at a width with no recorded line fails, naming the fix.
- Kind `screen`: `screen.<name>` or any picture in a folder named `screens`. Default parts follow what a batch holds,
  so a picture batch reads exactly the parts it read before (the first game's verdict unchanged).
- Checks: art.screens (T7, G1, G3, F1; target art.busyness; plant art.busy-screen) and art.outline (G1, G3, F1; new
  target art.outline, source control; plant art.lost-outline). Both read `<art run>/final/<style>/screens/`, not
  style/<style>/screens/ (that folder holds the T6 alternatives: the tabletop's screens read 1.7 to 3.3 hues).
  Missing folder with the art run on disk: fail art.no-screens with the fix. No anchors at a gate: fail art.no-anchor.
- record.ts --screens/--outline write accepted.screens / accepted.outline. Recorded: four-dollars.json (the first
  game's three) and docs/yard/delve/style/references.json (the three carried; outline from packet/screens/picked:
  19 figures, median >= 14.5, under <= 14.6%).
- Delve now: print/screens (T6's) fails the homes (3.66, 3.76 hues) and the tabletop alternative; packet picked passes.
- First-game tests: big-fluffy's art run is a later state (piece.* pictures, 1874 files differ) and fails the
  YARD_ART_RUNS tests for that reason. A trunk-state art run was materialized from the shared LFS store as symlinks
  (scratchpad/noir-trunk, tools/materialize.py): all 55 art check tests pass on it.

## 3. Finals read a game's own table (code done, tests green; byte proof running)

- tools/art/finals.ts names no game: `FinalsTable` (rows, finish per row, listed, background, height, person, scenes,
  drawnScale, cuts, aliases, stage, casts, hub, act1). The first game's table is games/four-dollars/art/finals.ts
  (HEIGHTS, DRAWN_SCALE, hubManifest moved there unchanged; the hub's crop/whole/flat/fit is its `finish`). A data-table
  game gets `tableFromArt` from its catalog tables (figure `height`/`anchor`, person figure `height`, `finals` for stage,
  drawn scales and cuts per style, all optional in GameArt). `pnpm art:finals [--game <id>] [<style>]`.
- No packages/core change: the table is found by file (`yard/games/<id>/art/finals.ts`), as the catalog finds tables.ts.
- Tests: finals.test.ts unchanged but for the table argument (46 pass); finals-data.test.ts: a made-up data-table game
  painted by Pillow (6 pass), and delve through its manifest under the game trap (no first-game import).
- Byte proof: the old tool's output on the trunk-state raw/B (scratchpad/noir-trunk, materialized) is being written
  to scratchpad/finals-before; the new tool's to finals-after, then cmp every file and the manifest.

## 4. Jobs and catalog at 100 to 500 pictures (done)

- Fixed, each with a test: catalog paints the pose plan (boss attack/contact; defeat in code), a pose with no words
  waits; packet read from yard/games/<id>/style/packet-<style>.md first (act stages cannot write docs), a packet not in
  the one format refused with where to write; art check places piece.<id> (class test over the first game's rows);
  coverage skips scaffold keys and is off G1 (pilot); codex_image.py image lock + --stop-after (python unittest);
  catalog sizes the disk plan at the art plan's figure and refuses jobs that do not fit (delve: 300 pictures need 17.6
  GiB on a volume with 13.8 free).
- Not mine (harness/run, the other builder's): docs not writable at G1 (references `picked` re-record), a recheck at
  launch, measuredInputs' bytes-per-picture early in a game. Listed in harness-HB-art.md.
- DESIGN 7.3 lines committed by hunk (the other builder holds open edits in DESIGN.md and BUILD.md). BUILD.md row
  left in harness-HB-art.md for whoever commits BUILD.md.

## Finals byte proof (done)

- before (13f6cc85's finals.ts) vs after on the trunk-state raw/B: 456 of 456 identical, manifest included.
- committed final/B vs before: 448 identical; the rest is content and table drift since those finals were written
  (6 dropped cards, benny_lusk's alias files, 4 re-rendered door-glass figures, manifest entries). Same for both tools.

## The live-games lint (the other builder's, c360858a)

- finals-data.test.ts named the second game: moved to the fixture game lamp-lit and the stub (the CLI now runs on
  --from/--out without an art run). catalog.test.ts moved to lamp/lamp-lit and the stub; check.test.ts uses the
  scaffold's own pack, and the second game's partial-read copy is dropped (the control test covers it; its python
  test lives in its art run). screens.test.ts: moving to controls and the first game.

## End (2026-12-08)

- Green at this head: tsc (tools/art, tools/art/check, harness, games/four-dollars/art, tools/audio, loops,
  packages/client, tsconfig.test.json); art check tests 58/58 with the trunk-state first-game art (45 + 13 skipped
  without); art tool tests 57/57; python unittest 3/3; harness tests 111/111; brief 64/64; story 41 (+1 skipped);
  intake 67/67; yard ledger check ok. origin/yard-trunk is contained in the branch; pushed.
- Not run: pnpm game as one loop, the harness dry run, pnpm gfx; no picture generated; the finals on the second
  game's own raw pictures (it has no raw folder: its finals are keep.py's copies).
- Record: harness-HB-art.md. BUILD.md row and DESIGN 7.3 lines committed.
