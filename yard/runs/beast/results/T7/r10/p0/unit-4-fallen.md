# T7 r10 p0: unit-4-fallen

Unit `fallen` of the architect's plan (`run/results/T7/r10/p0/architect.md`), stage T7 (the slice) of `beast`, round 10.
Lane: graphics (`yard-trunk-lanes/graphics`). My paths: `yard/games/beast/art/fallen.ts`,
`yard/games/beast/client/fallen.tsx`, `yard/games/beast/client/test/fallen.test.tsx`. The work is uncommitted, for the
integrator. It answers LN203, LN205, LN206, LN207 and LN208.

## In one line

Some rooms now hold the Site's dead staff on the floor. The game's data says who lies in which room, the same every time
for a run, most in Act 1's first three rooms. The stage lays each body behind the fighters, and a hover over a body says
who they were and their viewer status.

## What each file does

- **`yard/games/beast/art/fallen.ts`** (the data, LN203, LN205, LN208):
  - `fallenIn(runSeed, act, row, caseId)` gives the people on a fight's floor. `row` is the plan's row as the engine
    unit passes it: the stop's row plus one, so 1 is the cold open and 0 is off the plan.
  - A room in Act 1's rows 1, 2 and 3 holds anyone at 0.9, 0.7 and 0.5. Every other room holds anyone at 0.12.
  - A first room holds one to three people, and a later room holds one or two.
  - Over 4,000 runs of eleven fights each, a run shows 4.7 people, and 77% of them are in rows 1 to 3.
  - Each person has a role (`FALLEN_ROLES`: D-class, scientist, soldier), a badge in the Site's way of talking, the
    number of his videos they liked (0 to 300, none for one in five), whether they subscribed, and a floor spot of
    their own. Examples of badges: "D-4471", "Dr. Pell, Research", "Sergeant Haskell, Night Shift".
  - Act 1's soldiers are the night shift, the people the Counting Man found (the bible's `boss-1.harm`). In later acts
    they are "Site Security".
  - The rolls use their own key (FNV-1a, then mulberry32, on the seed, act, row and case). They never use a run's rolls,
    so a fight plays the same with the fallen and without them.
  - The file is self-contained. The art folder's own project compiles it and cannot read the client's React types.
- **`yard/games/beast/client/fallen.tsx`** (the page):
  - A type check holds the data's types equal to `shape.tsx`'s `Fallen`, `FallenRole` and `FallenIn`.
  - `fallenPlaces(fallen, floor)` gives `Layout.fallen`. The fight unit's `layoutOf` already calls it with the stage,
    the fighters' line, his height and everything standing.
    - A body is a person 0.8 of his height, lying 0.9 of that long.
    - Its feet are 0.1 of his height up the floor from the fighters' line. Both stages draw it behind them.
    - It lies clear of every figure and the open cage where the floor has room (the packet, section 18). It moves along
      the floor at most 0.11 of the stage's width from its spot. A body with no clear place there takes clear room left
      anywhere on the floor. A body with no clear room anywhere lies near its spot where it covers least. No body is
      ever dropped.
  - `fallenFigures(fallen, layout)` gives each body as a stage figure:
    - kind `bystander`, art `ART.fallen(role)`, weight `heavy`;
    - feet at the foot of its place;
    - as tall as its place. The box is as long as the look unit's stand-in reach draws the body (art.tsx
      `figureReach`): the 2D stage scales a drawing by the height of its ink, and the 3D stage scales the rig.
  - `FallenSpots` gives the hover over each body (`data-fallen`). fight.tsx already draws it before the fighters' hovers.
    - It is no control: it takes no press and no focus, and it carries `aria-hidden`.
    - It waits for its body to stand, as a plate does (`useArrived`).
    - Its tooltip title is the badge. Its line is `viewerLine`, one whole sentence: "They liked 14 of your videos and
      were a subscriber." or "They liked none of your videos and were not a subscriber." The owner's words are under a
      dated comment.
- **`yard/games/beast/client/test/fallen.test.tsx`**, 13 tests, all green:
  - the same input gives the same people;
  - over 3,000 seeds, rows 1 to 3 hold more than three times what any later row holds, later rows still hold some, and
    rows 1 to 3 hold between 65% and 90% of the fallen;
  - each person is whole, with a unique badge and spots apart;
  - no badge carries a name from the research's belongs lists (B5.26, for example D-9341);
  - no file of the game's rules (`content`, `mechanics`, `bible`, `players`, `variants`) or of core or sim imports the
    data (LN206, LN208);
  - placement: bodies stay inside the stage and behind the line, do not overlap each other, and lie clear where there is
    room; a body with no room near its spot uses room left elsewhere; none is dropped on a full floor;
  - the figures, and the hover's title and line;
  - the hover is no control;
  - no badge or line says the fallen do nothing (LN207).

  Two mutations failed tests. A line that adds "It changes nothing." failed two tests, and later rooms at 0.7 failed
  one.

Commands, from the lane's `yard/`: `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts
test/fallen.test.tsx`. `tsc -p games/beast/client`, `-p games/beast/client/test` and `-p games/beast/art` show no error
in these files. At my last run, the whole client project and the art project had no errors at all.

## For the integrator and the look unit

- **The 2D stage draws a body off the middle of its hover.** I measured this on the look unit's stand-in, rendered at its
  own aspect. The shell's 2D stage puts a drawing's feet at the middle of the ink in its bottom 6% (packages/shell/src/
  stage/actors.ts `measure`). On a lying drawing, that is its lowest part, not its middle:
  - scientist: +0.14 of its length (the clipboard);
  - soldier: -0.09 (the helmet);
  - D-class: -0.06.

  At 1440 by 900 a body is about 216 px long, so it is drawn up to 30 px off its place. The hover still covers most of
  it. The fix is in `client/art.tsx` `fallen` (the look unit's path): for example, a floor line under the body's whole
  length, so that the lowest ink is centred. The 3D cast centres its rig, and its `FALLEN_LENGTH` of 2.3 agrees with
  the box (2.33 times its height).
- **Shape request:** `shape.tsx` could take `Fallen`, `FallenRole` and `FallenIn` from `../art/fallen.ts` (`export
  type { ... } from`), so there is one definition. Until then, the type check in `client/fallen.tsx` holds the two
  equal.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Rooms hold anyone at 0.9, 0.7 and 0.5 in Act 1's rows 1 to 3, and at 0.12 elsewhere. A first room holds one to three people, and a later room one or two | Other numbers. LN203 gives none | "mostly just at the beginning but occasionally later on": the probe gives 77% in rows 1 to 3 and about one later room a run | `FIRST_ROOMS`, `LATER` and the count in `art/fallen.ts` |
| 2 | Badges use the Site's way of talking: a D-number; "Dr. <name>, <department>"; "<rank> <name>, Night Shift" in Act 1 | Plain role words ("a D-class worker") | B5.22 and WORDS rule 9: names keep the trade's way. The bible's night shift is Act 1's dead (`boss-1.harm`). Names are invented and checked against the belongs lists | `badge` in `art/fallen.ts` |
| 3 | The viewer status is one whole sentence: "They liked 14 of your videos and were a subscriber." | "Liked 14 of your videos. Subscribed." | WORDS rule 4: plain sentences, not a run of fragments | `viewerLine` in `client/fallen.tsx` |
| 4 | Bodies lie behind the fighters, clear where the floor has room, and behind someone when it has none. No body is dropped | Drop a body that has no clear room | LN208: the page draws the people the data gives. At 1024 the floor is full of the cage and the things | `fallenPlaces` |
| 5 | A body is a stage `bystander` at weight `heavy`, so it breathes very slightly until the harness gives a still figure | Kind `down` | `down` is flattened in 3D and draws a defeat pose in 2D that the fallen drawing does not have. A heavy bystander's breath is 2.2% of its height | Ask T7-still-body |
| 6 | The hover takes no focus | Make it focusable | The figures' own hovers take none. Bodies would add Tab stops between the cards and the end of the turn | `focusable` in `FallenSpot` |

## Asks

- **Filed: T7-still-body** (to harness). A stage figure that never breathes, sways or flinches, for a body on the floor.
  It is open.
- **Asks this stage must close** (T3-cage-screen, T3-noise-count): not this unit's. The integrator answers them.

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It had 115 rows each time, LN6 to LN383.
Taken by this unit: LN203, LN205, LN206, LN207 and LN208. Also met here: LN193 and LN200 (no picture made, and the
stand-in is drawn by the look unit's art key) and LN192 (no change to the look). LN204 (the Site's damage) is the look
and packet units': it is listed for the 3D redo in `art/tables.ts` and in the packet's section 18, and this unit draws
no damage. Every other row is either placed at another stage or taken by another unit of this round, as the result
lists.

## Done and open

Done:

- the data for which rooms hold whom;
- the layout helper, the stage figures and the hover;
- 13 tests;
- the harness ask for a still figure.

Open:

- The bodies breathe very slightly as bystanders (ask T7-still-body).
- The 2D stage anchors each lying stand-in off its middle, by up to 0.14 of its length. This is the look unit's
  `client/art.tsx`.
- No recorded frame shows the fallen yet. That waits for the integrator's `pnpm gfx`, and the frames unit tags such a
  frame `fallen`.
