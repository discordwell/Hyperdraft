# G1 r1 p0, the pilot: the cast and a pilot of every kind, built

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G1`). Style `voxel`, built, not painted
(LN48): nothing was spent from the image plan and the image tool was not run. Notes: `run/notes/G1-r1p0-pilot.md`.

## The gate

`pnpm yard check --stage G1 --game delve --record` (the gate built the client from this tree and composed the screens
again itself): 9 of 9 pass. art.built (gate, 389), art.consistency (gate, 100), art.hue-spread (band, 103),
art.likeness (advisory, 5), art.outline (band, 157), art.public-paths (gate, 166), art.screens (band, 75),
art.vibrancy-and-busyness (band, 108), story.one-face-one-person (gate, 17). `pnpm gfx --game delve`: green (71 frames,
the client's tests and typecheck, 26 of 26 plants). The art folder's typecheck and the art tools' catalog and finals
tests pass.

## What was made

Every model is in `yard/games/delve/art/built/voxel/`; `pnpm art:build --game delve` rendered them into
`art-runs/yard-delve/final/voxel/` (121 finals, up from 73). Every render was opened.

- **Every boss (LN22).** The Mason, Act 2's boss (`figures/delve_maren.vox`): a hunched giant of strong mauve stone,
  forearms like boulders, a small head with the King's gold eyes, a square mason's cap, the King's green apron, a hod
  of violet stair-blocks, a long iron bar with a blade (his spear), six poses with the thrust as his contact frame.
  1.57 of Wren's height, under the King's 1.74. The Great Tor and the King were built before.
- **The whole recurring cast (LN22).** Tansy (`figures/trader.vox`): tall, brown-skinned, a wide lilac straw hat, an
  azure coat, a peddler's pack, a lantern on a pole. Marl (`figures/surveyor.vox`): small and stooped, bald with a
  white fringe and moustache, spectacles, a patched jade coat, a lamp held out. Each person has one face: `bust.smith`,
  `bust.trader`, `bust.surveyor`, each a scene of that figure's own head.
- **Every foe of Acts 2 and 3, one step past the brief.** No foe stands in now: the Lake Eel, the Coiled Shell-Beast,
  the Stair Watch, the Lake Serpent, the Mender, the elder Mender (its own picture: a rose hood, a yoke of two buckets)
  and the Lamp-eater, each in the pose plan's five poses. Coverage went from 61 keys without a picture to 20.
- **Each act's end (LN47).** `panel.rubble` (Act 1's close: the Great Tor come apart on the hilltop, the hole open
  down into the dark, Wren and Marl at its rim) and `panel.the_last_block` (the ending: the last course on the
  house's roof, Wren on it, Keld, Marl and Tansy at the door). Act 2's close is T7's `panel.the_door`; the intro's
  three pictures and the run page's ways down, shut walls and harder way were T7's and stand.
- **The packet where the catalog reads it**: `yard/games/delve/style/packet-voxel.md`, the style stage's copied whole
  and amended: the new cast by silhouette with measured heights, the faces, the closes, stage lines for Acts 1 to 3
  and the plate's picture closing (the catalog could not count a place without them), character colours.
- **The art tables**: `yard/games/delve/art/tables.ts` (`art`: 21 figures, 3 faces, 5 places, 6 panels) and
  `art/subjects/cards.json` (23 briefs) and `relics.json` (the kit's 5). `pnpm art:catalog --game delve --plan`: 158
  pictures made, 20 waiting (the fights' own plates). A built style writes no jobs.
- **Composed screens**: seven fights added to the client's compose frames (fights 11, 12, 13, 14, 17, 18, 19), so
  every new foe stands on its own ground at the five widths: 60 screens, 15 scenes.

## Measures (the art check, before anyone looks)

- The cast, 103 pictures: red plus orange 1.1%, near-black 6.5%, dominant hue blue, chroma 33.5, strong colour 83.7%
  (floor 76.3%). 100 figures on their baselines, 210 pairs, no fault.
- Screens: 0 of 60 under the hue line or the busy line; outline: 157 figures, the weakest median 21.0 (line 14.5).
- Likeness, for a reader: `bust/trader ~ char/smith` 0.488. Read by eye: Tansy (brown skin, dark hair, wide hat) and
  Keld (pale, grey bun) are plainly two people.

## Found and fixed while working

- The Lake Serpent was first a mustard too near Wren's coat, then an azure the Stair already holds: its fight read
  3.50 to 3.63 hues against 3.83. Now rose, built at 1.15 of its first size.
- Single-foe fights on the Stair still read 3.75 to 3.81 at 1280x720 after recolouring the Mason, the watch and the
  serpent: the stage holds a large foe smaller on a short screen, and the deep teal under the hand fills it. Fixed at
  the ground: the Stair's cut face (`client/skin.tsx` `GROUND.salt`) gains one row of the Old Country's violet under
  its green stone (the next place's ink below this one). Every Stair screen now reads 4.30 or more at 1280.
- The Watch's pike hid its face and its fallen shield reached two voxels under its feet; the Mender's hammer hung
  upside down in its wind-up; the serpent's humps stood as rings on the ground. Each fixed in its model; the art
  check's baseline part and the composed screens' outline part hold them.
- The Mason's bar made him taller than the King: shortened.
- Tests: `client/test/look.test.tsx`: new, every foe of every act is drawn from its final in each pose its plan asks;
  the stand-in test now reads every foe's stand-in (none is missing); the packet test reads the lane's packet and its
  stage lines.

## Asks filed

- `G1-story-pictures` (gameplay): the story's picture table is empty; it should name who each new picture shows.
- `G1-seam-pictures` (gameplay): the acts' closing pictures' keys, for when the content declares the seam (T7-act-seam).

## Done, and open

Done: the whole cast and every boss built, every foe of the slice built, each act's end pictured, the packet, tables,
briefs and plan, finals through the tool, 60 composed screens and 15 scenes, the gate green.

Open: the 20 fights' own plates (`bg.case.delve_fight_<n>`) have no picture, so the art check's coverage part fails on
them: they are the acts' art stage's (G3, LN22), as variants of the three places' plates. The people's pictures reach
a player only when the seam's scenes are declared (asks above).
