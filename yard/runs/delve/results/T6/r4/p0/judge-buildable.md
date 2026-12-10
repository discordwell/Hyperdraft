# T6 r4 p0 judge-buildable: the three built treatments, by what this engine can build and its checks can prove

Stage T6 (style) of `delve`, round 4, after the owner's send-back (LN48). My lens alone: can the treatment be built in
this engine and proved by its checks. Paths are from the graphics lane's root unless they start with `run/`. I changed
no file in the lane.

**Rank: draft-1, draft-2, draft-codex.** All three are buildable: each renders again from nothing through
`pnpm art:build`, byte for byte, and each passes every part of the art check a style draft can pass. They differ in how
far the composed screens are from what the client and the shell draw today. Draft-1's screens are the nearest, and it
is the only one that showed both of LN48's strengths as two different things to build.

## What I ran

| Check | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| `pnpm art:build --game delve <draft>` into the scratchpad, compared with the draft's finals | 41 rendered in 43 s; 43 files, 0 differ | 33 in 45 s; 35 files, 0 differ | 46 in 69 s; 48 files, 0 differ; 4 plates not the catalog's shape, 2 busts touch the canvas edge |
| `pnpm yard art check <screens> --game delve` | PASS, 20 screens, 56 figures | PASS, 10 screens, 28 figures | PASS, 30 screens, 72 figures |
| Closest screen to the check's busy line at 1024 and at 2560 | 11.9% of 12.1%; 10.4% of 10.7% (three crawlers) | 11.8% of 12.1%; 10.5% of 10.7% (two foes) | 11.0% of 12.1%; 10.6% of 10.7% (two foes) |
| Fewest hues on a screen (the check's line 3.83) | 3.93 | 4.01 | 3.84 |
| Weakest outline (line: median 14.5, at most 14.6% of the edge under 10) | 15.8; 4.1% under | 22.0; 0.0% under | 20.0; 14.0% under |
| The same check on the finals | hue, vibrancy, busyness, consistency, built pass; coverage fails | the same | the same |
| Busiest bare plate (the check's line 6.6%) | 3.7% | 6.2% | 6.4% |
| Least-moved pose (the check's line 5.0%) | 19.6% | 20.4% | 6.6% |
| The cast against a voxel references file (`--refs` draft-1's `references.voxel.json`) | pass | pass | pass |
| Changes outside the draft's own paths (`git status`) | none | none | none |

Coverage fails for all three as a style draft's does. I opened every composed screen: the built strengths one by one
at 2560x1440 and 1024x768, the lesser strengths and codex's 1440x900 in sheets tiled in the scratchpad. I also tiled
each cast's finals and two plates from each draft.

## What the engine holds today, which the ranking rests on

- **The slice's composed screens are photographs of the real client** (`yard/games/delve/art/screens.ts`). A draft's
  Python composer is a mock. The treatment that is picked ships through the client's art table and its layout.
- **A place behind a fight is already the shell's.** `StageTable.backdrop` takes a picture or a drawing
  (`yard/packages/shell/src/game.ts`); a picture covers the stage's rect and stands on its foot
  (`stage/backdrop.ts`). Delve's stage rect ends 8 px under the feet (`client/table.tsx` line 201). So a built plate
  with its floor near its foot drops in with one line; a full-screen plate needs the stage rect widened to the page.
- **The shell draws a contact shadow under every figure** (`stage/actors.ts`), shows a recover pose where one exists
  and any named pose a beat asks for (`stage/director.ts`).
- **The pose plan's reader** wants `painted`, `roles`, `enemies` and `code`, and refuses a pose listed both as a
  picture and as code (`yard/tools/art/check/game.ts` `parsePosePlan`).
- **The catalog plans places as `bg.case.delve_fight_<n>`**, twenty of them. No draft names a place that way. Whoever
  is picked owes the twenty as variants of its three.

## 1. draft-1, the built world

By eye it is the clearest cast: six figures that read at 1024x768, one grain for people and world, cool grounds with
the cast in inks the ground lacks. It reads as its own block world.

**Take.**

- **The composer that stands every part where the client stands it** (report lines 32 to 34; document lines 125 to
  126). `fightLayout` is ported, so plates, the course with laid cards and marks, Work and the hand are where T7
  already draws them. What the owner sees at the stop is what the slice can photograph.
- **Both strengths as two builds** (document lines 29 to 35). `figures` is the client as it is with new figure finals.
  `built` adds a plate and a cut face. The step between them is small and known.
- **Plates in the catalog's shape with the floor near the foot.** `bg.*` finals are 1672x941 and fit today's stage rect
  as a `{ picture }` backdrop.
- **The muted cut face** (report lines 68 to 71). It is flat low-colour blocks, so the client can draw it in code
  under the course at any size; it needs no picture.
- **A three-foe fight inside the busy line** (the caves, and the King with two of his folk). It is the only draft that
  measured the crowded case.
- **`references.voxel.json` in the check's own shape** (report lines 85 to 87). All three casts pass against it. The
  synthesis needs such a file whatever it picks.
- **The client's keys** `player` and `villain`, and its cost table (document lines 204 to 213): 20 to 40 minutes a
  figure kind.

**Drop, or mend before it is kept.**

- **The place on each `built` screen is not the plate.** `compose/screens.py` (`render_jobs`, lines 579 to 599) renders
  each scene again at the screen's own size through `compose/render.ts`. The shell would show the one 1672x941 plate,
  covered and cropped. The screens overstate the fit; the floor must be deep enough to take the feet at every size.
- **The course's rendered blocks are outside the route** (document lines 133 to 134). `tiles/*.scene` is not a folder
  `art:build` reads; the 41 finals hold no tile. Draw the blocks in code as the client does now, or file an ask for a
  kind the finals table knows.
- **The King at his model's height** (report lines 75 to 77). His intent chip tucks under the run bar at both sizes.
  Cap him to the stage's room, as the client's fit rule caps a wide beast.
- **`poses.json` is not in the reader's shape**, against document line 182. It names `built` where the reader wants
  `painted`, and lists `defeat` for three figures and under `code`. `parsePosePlan` throws on both.
- **`char.smith.idle`** should be `person.smith`, the client's key. **`villain`** does not count for the boss in
  coverage, which still wants `enemy/delve_stowe`.
- **The claim that code can tween between poses** (document lines 194 to 195). The shell shows stills. An in-between
  is one more `pose` block and a render, which is cheap, but it is a picture and not a tween.
- **Open item 1, no contact shade** (report lines 170 to 171), is the mock's and not the game's: the shell draws it.

## 2. draft-2, the Diorama

By eye it has the richest places and a strong Wren. Its foes are rounder and finer-grained, and its screens are the
most saturated. The grass mat on a cut of soil is the genre's best-known picture, as its own document says.

**Take.**

- **One plate a place, cropped by the screen** (`built/scripts/compose.py`, the crop at line 71). This is how the
  shell covers a stage. The floor is a deep plane, so the feet land on it at every size of the grid.
- **Its own test** (report lines 39 to 40): every screen at both sizes with a mask, every figure inside its screen, no
  home path in a saved file. The other two have none.
- **The image tool's evidence** (report lines 44 to 48). A render as the reference holds the look; words alone bring
  back a square moon. That settles how any later painted picture is made.
- **The boss named `delve_stowe`**, which coverage counts.
- **The strongest outlines** (22.0 with nothing under the line).
- **Its plain list of what is weak** (document lines 218 to 230).

**Drop, or mend before it is kept.**

- **The furniture's own layout** (document lines 150 to 151). The hand in a tray, laid cards hung over the course at
  half size, Work in rose and the run bar are not the client's. Only the hero's box and the foes' centres are the
  client's (document lines 139 to 140). The stop would show a layout T7 has not built.
- **A design 1440 high scaled down to 1024x768.** Status chip numbers come out about 8 px. The client does not scale
  that way, so the small screen is not what would ship.
- **Two foes a fight.** Already 10.5% of 10.7% and 11.8% of 12.1%. A third foe is unmeasured and likely over the line.
  The bare house plate is at 6.2% of 6.6%.
- **Full-screen plates need the stage rect to be the whole page.** That is a change in `client/table.tsx`, and the
  shell's shade under the bottom band would then darken the soil the screens show bright.
- **Only the step beyond is composed.** The asked step is claimed (report line 25) and not shown as a screen.
- **No references file in the check's shape and no pose plan as data** (report lines 87 to 88).
- **Open items 2 and 3** (report lines 78 to 79): foes have no recover or defeat, and the lamp-eater and the risen
  stone are 86.7% alike in silhouette.

## 3. draft-codex, Fernlight

By eye it is the weakest. Wren does not read: her face, hair and pack merge at every size. The colour is muted beside
the other two, and the serif title band belongs to another kind of game.

**Take.**

- **Six poses for every fighter** (report lines 31 to 33; document line 236): idle, attack, contact, hit, recover and
  defeat, each a `pose` block. It is the fullest pose set of the three.
- **1440x900 beside the grid's ends** (report line 32). Three widths show the layout holds between the ends.
- **The ask `T6-built-skip`** (report lines 57 to 60). The silent skip is real and the picked treatment will meet it.

**Drop.**

- **The look's keyline** (`look.json`: outer 0.16 of a voxel, no inner line). It is why the figures blur. The weakest
  outline has 14.0% of its edge under the line against a limit of 14.6%.
- **Three readings a hair inside their lines**: 3.84 hues of 3.83, 10.6% of 10.7%, and a least-moved pose of 6.6% of
  5.0%. One more foe or one palette change fails the gate.
- **Plates of 1800x900 and 1800x940.** The build warns on all four, and on two busts that touch the canvas edge.
- **The keys `wren` and `keld`.** The client reads `player` and `person.smith`.
- **The course as a strip of text chips** (document line 63). Laid cards are not cards, and no card shows its width as
  it lies. It is the layout furthest from the client's.
- **Two strengths that are one build** (document line 75). Both stand on built plates; they differ in a header band
  and the furniture's edges. The asked step is not shown.
- **A cost table of render time only** (document lines 246 to 248). It gives no hours for the modelling, which is the
  cost.

## What the synthesis owes for the pick to build

Whichever is picked, each of these is a thing a check or the client will ask for:

1. A plate a place in the catalog's shape, read through `StageTable.backdrop` as a picture, with the floor deep enough
   for the feet from 1024x768 to 1440x900.
2. The course's blocks and the cut face drawn in code, or an ask to the harness for a kind the finals table knows.
3. The pose plan in the reader's shape, and the client's keys for the hero, the smith and the boss.
4. A references file for the voxel look in the check's shape, with the ask to the harness to record it. Draft-1's is a
   start.
5. The composed screens for the stop laid out by the client's `fightLayout`, with three foes on at least one.

## Done, and open

**Done.**

- Read the three reports and documents and opened every composed screen at both sizes.
- Rendered each draft again from nothing in the scratchpad and compared every final with the draft's.
- Ran the art check on each draft's screens and finals, and each cast against a voxel references file.
- Read the shell's backdrop, shadow and pose code, the client's layout and the pose plan's reader, to judge the fit.
- Ranked the three and listed what to take and drop, each with its line.

**Open.** Nothing of mine.

**Left.**

- I did not run `compose/world.py`, `gen_props.py` or either composer: they write into the drafts' own paths. That the
  generators give the same models again rests on their fixed seeds, which I read and did not run.
- I did not run the stage's gate. It reads the kept finals (`final/print`), which no draft changes.
- The ranks by vibrancy, by the owner's rows and by boldness are the other judges'.
