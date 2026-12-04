# Screen C0: the foundation (notes)

Task: base (merge fixes, art catalog for people/force/new backgrounds, wider canvas), fixtures (five reference states under ?hooks=1), symbol set (table + sheet), the four missing drawings (ui-v2-additions.md), the word counter e2e (failing on today's screen).

## Log
- 2026-12-04: started. Read rulings, ui-v2, audit 0/2/5.3/5.6/6, core2-observation, core2-client-asks.
- Base: at fd414a34 (core2 staging merged with main) `pnpm typecheck` clean, `pnpm client:test` 37 files / 165 tests green, `pnpm client:build` green (7:47, mostly the music beds downloaded once into this fresh worktree; the build re-stamped CREDITS.md and manifest.gen.ts with today's check date, reverted). Nothing in the client broke at the merge.
- tools/art suite (not in `pnpm test`): 7 tests fail at base, all on the runner (core2's new enemy the art tool's packets do not know). Not this step's.
- Catalog: AUGIE_POSES now core's nine (theme/poses.ts, a record over core's AugiePose so a new pose fails the typecheck; catalog.ts re-exports it, its duplicate deleted, poses.ts's unused ENEMY/BOSS copies deleted), `force` drawn in code (shoulder down, feet wide) with skin A's punch stand-in; kind `person` with six rows (cast.ts FIGURES; VOICES the four with no figure; a test fails on a content person in neither), drawn in code by busts.ts personFigureSvg until art; manifest `people` parsed (ManifestPerson). The five cases once on the Flats plate are streets with their own picture (parent null). Three tools/art tests that described them as district-staged updated to the new truth (letterbox count 27 -> 32, the weather test on a synthetic district-staged row).
