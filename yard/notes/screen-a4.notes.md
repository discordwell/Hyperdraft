# Screen A4: the new art on the stage (step 1)

Goal: put art top-ups 2 and 3 (frozen set B-frozen-1205c) on the YARD fight stage, fix the bubble tail that crossed a chip, and photograph all 27 cases' first turns (and later beats) at 1440x900 into shots/v2/a4/.

## Checklist
- [ ] 1. merge hyperdraft-yard-design-64a80661; move builds/tests to B-frozen-1205c; repair what new pictures move
- [ ] 2a. Augie faces subject where a left pose is painted; `faces` on every step whose subject is left; content lint
- [ ] 2b. look pose vs crouch over all 27 cases' lens steps; vocabulary
- [ ] 2c. occluders (Big Sal desk, Bridget barrels, bed), also on reverse shot
- [ ] 2d. wave at a way: figures in the opening, darkened, rim-lit, clipped; placed by polygon
- [ ] 2e. new people and busts: driver, drifter, five voices, landlady and drifter busts; driver in cab window then on pier
- [ ] 2f. Debtors by cast figure, no two alike
- [ ] 2g. rat at manifest size; first room's doorway (landlady; Down the stairs); Pier Nine truck in water; Flats cellar door for Professor
- [ ] 2h. Sneaky Pete's card picture
- [ ] 3. bubble tail crossing a chip: check all 27 first turns + every legal spend staged; fix cause
- [ ] 4. photograph 27 first turns at 1440x900 into shots/v2/a4/, plus later beats; look; fix
- [ ] gates: typecheck, test, lint, wiki:check, client:build; commit

## Log
- 2026-12-05: started at 3db2f1bc. Read worker.md, the client README, ui-v2 (D12-D17) and its additions, screen-look-3, screen-fix3 notes, screen-art-asks, art top-ups 2 and 3, BRIEF 5.1/5.4/5.5.
- Merged hyperdraft-yard-design-64a80661 (bb804170: the art tools, top-up 2 and 3 notes; no client file). Client tests 268/268 on the merge. `sync-art` with YARD_ART_OUT=B-frozen-1205c: 319 keys, 292 real (283 on B-frozen-1205), 27 drawn. Nothing in the code names B-frozen-1205 but a dated comment (AUGIE_AHEAD's measure).

## Expected behaviour (written before building)
- Catalog: rows for the seven Debtor figures (char/debtor_<fig>/idle|attack|hit), a person row for each painted person (the driver and drifter their own art now: FIGURE_STANDS_AS goes), bust rows for the five voices, the landlady and the drifter, a `duty` row for duty/study, Augie's `look`. parseManifest reads `ways` and `casts`.
- Augie: any step with faces "left" draws `<pose>.left` where painted (lips, force, boot, book, lens, look); a step whose subject is at his left says so (`subject`, `faces`), held by lint 20's facing clause.
- look: a new AugiePose; each lens step re-read: watching people or a room -> look, searching something low -> lens.
- Occluders: upstage figures (bystanders, waiting) drawn behind the manifest's cuts, also flipped on a reverse shot (code exists; prove it on the frozen manifest).
- Ways: a wave whose `via` way has a polygon on the plate stands its figures inside the opening, a fifth of their value, rim-lit while the tell shows, clipped to the polygon, feet placed from the polygon (drain gap shows the rat).
- Lines: every line bubble carries its speaker's face (bust disc; an enemy's face; Augie's bust).
- Pier Nine: the driver drawn in the cab window clipped to it while he is in the cab, on the pier once out.
- Debtors: each standing Debtor drawn as casts.debtor[name]'s first figure not taken by another standing Debtor (arrival order), else the Mugger's art; plate disc a yard man's figure face.
- The rat at its manifest height (0.105, STORY override deleted); Her Room's doorway with the landlady in it; Pier Nine's truck plate; the Flats' cellar door at the Professor's way.
- Sneaky Pete's card picture (real art now on disk via its catalog row).
- Bubble tail: no tail crosses a chip, tell or number in any first turn or staged spend.
