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
- a98a2ca5 catalog rows (Debtor figures, speakers' busts, duty/study, look). The art tool's tests (`vitest --root tools/art`, not in `pnpm test`) fail 10 in this worktree before and after (content differs from the main line's: the runner, sneaky_pete, the school's district plate); one more was mine (the pose order with the client's `look`), its expectation updated.
- 6d866fc3 Debtor figures by cast (store assigns `figure` as enemies are learned, arrival order, kept), faces for figures and the rat, rat override deleted, manifest `ways`/`casts` parsed.
- Pass 0 shots (a4/pass0, a4/beats0): Sal behind his desk, Bridget among the barrels, the beat cop and Ninth Street's pair behind their posts already read (the occluder code was there; the new manifest cut them). Vault: Leon, June and yard man 1. Left poses used (Calm her, Ask Tuesday, Block the chute).
- Found: Pixi 8's `mask` getter is undefined with no mask; actors.ts set masks only `if (mask === null)`, so no mask was ever set: the drain of a killed figure never showed (pre-existing), and my window clip did nothing. Fixed with `== null`; test/stage/actor-masks.test.ts fails on the old checks (both tests), passes now.
- 29076bb9 openings (stand.ts standInOpening: deep openings keep the spot, doorways stand the figure on the sill, windows/drains show it from the chest up under any cut foreground hanging over the top); 207e6f71 content restaging (look on six watching steps, chalk mark look.left, crates lens.left, silver buyer book, Pier Nine, Paddy Wagon).
- e307c341 tail and faces. Item 3 checked first on the build before the fix (old bubble code): the new stage-v2 test (every Act 1 first turn, every legal spend staged, the tail's wedge against every chip row's parts) passed at 1440, 1280 and 1024: the maintainer's defect does not reproduce at this head (screen look 2's measured rows took it off the chips). Its cause is still in the code: bubblePlace priced a tail through a chip per sample along its middle (600u² a sample) against a body covered at 0.2 per px², so a crossing could win. test/encounter/line-tail.test.ts puts Sal's arrival row over his head at seven offsets and three sizes: on the old cost the tail crosses it at 1280 with the row 30 left; now a wedge meeting a chip row is excluded while any place keeps clear (1e8), measured exactly (triangle against rect, shared/layout/screens.ts).
- Every line shows its speaker's face (LineBubble SpeakerFace: busts for people and Augie, the enemy's face as drawn).
- e4c5acc3 window figures by their face (heads.ts faceOf: HEADS moved from Face.tsx), 859a9568 the room's arrivals in its spot's opening (drain, chute).
- Scratch shots (shots/v2/a4/pass1, beats1, beats2; scratch spec e2e/zz-a4-beats.spec.ts, not committed): the picker in Her Room's window under the blind, the ragpicker in the morgue's coal hatch, the driver's head and shoulders in the cab's window, Augie in the water at the cab door and by the ladder, the drifter at Augie's left with Augie lips.left, look on the dips, the shells, Fulton, Ninth Street, the payday crowd, the cart, the chalk read standing turned to it.
- Item 2 checked with art top-up 3's words, case by case (look where he watches people or reads a room, the crouch where he searches something low): look on Spot the dips, Watch the shells, Which one has it, Through the payday crowd, What they took (spots the money on a hood), Which cart (the heap stands over his head on the cart's bed), The mark by matchlight (the chalk is at eye height: look.left, turned to it); the crouch kept on Find her (under the smoke), Search the study, The crates (lens.left, the stack at his left), The coat lining (at the slab), Off his bindle, The loose floorboard, Dot's bedroll, Find the bottle (the low rack), The driver's belt (reaching in at the cab's window; key was tried first and worked the air over the cab); The silver buyer is read off a ticket (book). test/stage/facing.test.ts holds every left-facing step to a pose painted facing left.
- 859a9568 the room's arrivals stand in the opening its spot lies in (the drain, the chute), as D12 says ("the Scene's chip at the way in, and the people there").
- Probe `face` for a figure seen from the chest up; stage-v2's face check uses it (the tell stood over the blind, over the picker's top, not his face).
- Palette (stage-v2 "the stage's interface stays in the skin's palette", shots/v2/palette-stage.json, interface pixels with pictures grey): blue-slate 86 to 88%, red 9 to 11%, yellow 2 to 4%, orange 0.2%, near-black 1.2 to 1.9%.
- e2e at this head (4831, alone): stage-v2, stage, verify-b, words, room, plan: 99 passed, 1 failed (v2-first-turn's face check, fixed above, rerun alone: 4 passed); cases.spec 3 passed.
- Gates so far: `pnpm typecheck` 0, `pnpm lint` 20/20, `pnpm wiki:check` ok (342 pages), `pnpm test` 191 files 3,140 passed.

## For the merge with yard-core2
- Staging edits sit on step lines that also carry symbol counts (no number changed): cases.ts what_they_took, the_mark_by_matchlight, the_crates, the_silver_buyer, through_the_payday_crowd; street.ts watch_the_shells, which_cart, spot_the_dips, Pier Nine (the quay's comment, IN_THE_CAB, case `people`, the scene's `at` 0.75, the three step lines), the Paddy Wagon (case `people`, both step lines; beat 2 is now a beat object with `people`); spine.ts which_one_has_it. A conflict on one of these lines takes the other side's numbers and this side's `{ at, pose, faces, subject }`.
- core/src/content.ts: `AugiePose` gains `"look"` (its doc comment too); no other core line.
- tools/art/catalog.test.ts: the expected pose order lists `look` after `force` now that the client lists it.

## Finish (2026-12-05)
- e2e alone on 4831 with the frozen art: stage-v2, stage, verify-b, words, room, plan 99 + 1 (the face check, fixed, 4/4 rerun alone); acceptance, act1, audio, band, chips, faces, run-screens, screens, seams, skins (skin A too), stage-play, symbols, table, verify-fixes 119/119 (40 min); cases 3/3.
- Shots: shots/v2/a4/<case>.png (27 first turns at 1440 by 900, stage.json), <case>-1280x720.png and -1024x768.png (the ten restaged cases), beats/ (every case played by a scratch player that moves each case on as little as it can, a still wherever the picture, the people or Augie's place change: 95 stills), beats-1280x720/ and beats-1024x768/ (the seven cases whose openings or staging changed), board-*.png (Study's tile) and two-drunks-pete-*.png (Sneaky Pete's card), at three sizes. The scratch specs were removed from e2e/.
- Gates: `pnpm typecheck` 0; `pnpm test` 191 files, 3,140 passed; `pnpm lint` 20/20; `pnpm wiki:check` ok (342 pages); `pnpm client:build` with YARD_ART_OUT=…/B-frozen-1205c 0 (322 real, 27 drawn: the case scenes no art paints).

## Left, and why
- The five voices' painted figures are not stood in the picture: a voice speaks from out of it (encounter v2 §7) and its bust now shows at its line's head; standing them is a staging choice for a later pass.
- A told wave of Debtors shows the hat glyph, not a face: which figure a Debtor is drawn as is fixed only as it comes in.
- The LOG keeps lines as text, without faces.
- The coal heap's told rats stand dark on the heap behind the first rat on the fight line, and the cellar's room rats in the drain's gap behind the rat standing on the drain: both openings are where fighters stand.
- The art tool's own tests (`vitest --root tools/art`) fail 10 in this worktree before and after this run: they read this worktree's content (the runner, Sneaky Pete, the School's district plate), which differs from the main line's.
