# T7 r9 p0: architect

Stage T7 (the slice) of `delve` (*The King Below*), round 9, a following round after the owner's send-back (LN44, LN48,
LN70). Lane: graphics, at `yard-trunk-lanes/words` (branch `yard/delve/T7`, head 36e952401, which holds the trunk's
code). My one change in the lane is `games/delve/client/shape.tsx`, uncommitted. Paths are from the lane's `yard/`
folder unless they start with `docs/` or `art-runs/`.

**In one line.** The slice stays the r7 client: the shell over the chassis with delve's pack, a row laid by gesture and
one Work. This round carries it onto three things that changed under it: the course's roads now read counts and three
things stand beside the course (T3 r6, T4 r4, T5 r10), the story is *The King Below* (T2 r3), and the look is the voxel
packet (T6 r5). The work splits into nine units with disjoint paths, coded against `shape.tsx`.

## Where the lane stands

- `tsc -p games/delve/client` fails with 6 errors, all in `table.tsx` `opLine`. The `follow` op is gone, and
  `edgeTier` and `foldMend` have new shapes (LN107; asks T4-drive-op, T4-road-ops). With the new contract the count is
  41 errors, every one in a unit's file.
- The client suite fails 68 tests in 4 of its 7 files. The frame script and the tests lay the old starter's Cairn,
  Drive Home and Swing Through by name, so most of the frames are never made (LN109; ask T5-frames-starter).
- The client still draws the print and the old story: `final/print`, the Fell, the Salt, the Noon Hall, Stowe and the
  splinter (T6 r5 says so; asks T4-pack-names, T4-tier-names).
- Six gates are new since r7's last gate: `screen.dress`, `screen.figure-size`, `screen.harder-way`,
  `screen.intro-pictured`, `screen.map-shows-ahead` and `screen.scene-shown`. Delve declares no map and no scenes
  (`content.map` is undefined), so the map and scene checks have nothing to read. A probe of
  `packages/sim/src/fight-pay.ts` on the pack found that no delve elite pays anything a player sees beyond a plain
  fight. So `screen.harder-way` fails on content whatever the page draws. I filed ask **T7-elite-pay** to gameplay and
  assigned it to A4, which holds LN45 (3).
- The voxel finals hold Wren, the wolf, the crawler, the King's Folk, the King, Keld (idle only), five plates, five
  card pictures, two relics, `panel.intro_meadow` and `panel.the_door`. Act 1 lacks the stone, the Digger, the bear,
  the Thaw (its elite) and the Great Tor (its boss).

## What the contract adds (`shape.tsx`)

Everything r7 had stays. New or changed:

- **`Outcome.onFace`** (LN106): the uid of what stands on the last block once the forecast's Work is done. The page
  reads the face from the forecast, not from its own rule. The fix is `notes/delve-why/fix-face-cover.patch`, and its
  test is `client/test/light-leaves.test.tsx` from `notes/delve-why/test-light-leaves.patch`.
- **`Idle`** is a union. The `alone` member carries `right`, the number of cards to the card's right, from the
  `alone` event's n (T5-alone-line).
- **`Beside`** and **`CourseTurn.beside`**: each thing beside the course, with its card, its own number, what it
  grows by, and its own fires at -1. Two things beside the course are never one card firing twice (T4-beside,
  T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks).
- **`Scale`** and **`CourseTurn.scales`**, keyed by uid, for every scaler laid, standing or beside:
  - `hitStanding`: Cairns standing, and the times Drive Home hits;
  - `foldMend`: walls standing, the step, and whether this Fold counts;
  - `edgeTier`: worked edges laid, the tiers, and whether this Temper counts.

  Each is read off the forecast's own Work and `course/standing.ts`, never a copy of a rule (T4-drive-op,
  T4-road-ops, T5-fold-chip).
- **`VALUE.besideN(uid)`** and **`VALUE.scale(uid)`** for those numbers, so `screen.truth` holds them.
- **`Pay`** and **`Cell.pays`**: what a way on pays beyond a plain fight, each word one of `payWords` for its case
  (`screen.harder-way`).
- **Glyphs:**
  - `light-room` (LN108: never the Lampstone's `lamp`);
  - `cairn` and `edge` (what the roads count);
  - `shut` (rock no way goes through, B5.27-run-page);
  - `relic` (a fight's pay).
- **`COMPOSED`**: `meadow`, `stair`, `old-country`, `old-country-8` (the widest course, ten cards) and `run` (the run
  page as the place it is).
- **`FRAME`**: frame ids that other units' tests read: `beside`, `two-folds`, `moves`, `run-elite`.
- **`INTRO_PANELS`** and **`panelKey`**: the intro's three pictures, `panel/intro_meadow`, `panel/intro_dusk` and
  `panel/intro_night` (story section 8).
- **`RUN_ART`** (`bg/run`): the art key of the run section the run page is drawn over (B5.27).
- **`Material`** is now a tier's metal by `TIER_NAMES` (wood, stone, bluesilver, lake-iron, roots-metal), or
  lampstone. A place's ground is its `Place`.
- **`BuiltLook`** adds `light-room`, `temper` and `lode` (LN108, T5-beside-marks).
- **`Look.rings(heard, of, place)`** draws `NoiseView.heard`, part rings included (T5-ring-half).

## The units

No two units share a path. Each unit:

- reads `shape.tsx`, this report and the recipe ("A game's T7", `notes/harness-X5.md`);
- typechecks only its own files: `node_modules/.bin/tsc -p games/delve/client 2>&1 | grep '^games/delve/client/<file>'`;
- runs only its own tests: `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/<file>`;
- never runs `pnpm gfx` or the gate, which are the integrator's;
- holds every string a player reads to `docs/yard/harness/WORDS.md` and `docs/yard/delve/words/VOICE.md` (LN34,
  B5.21, B5.22);
- names things by the pack's own names: the Long Meadow, the King's Stair and the Old Country; the King; the King's
  Folk; the tiers by `TIER_NAMES`;
- changes `shape.tsx` only by asking for the change in its report;
- keeps every r7 behaviour its files had unless a change below or a late note replaces it.

`client/` below is `games/delve/client/`.

| Unit | Paths | Closes |
|---|---|---|
| engine | `client/engine.tsx`, `client/turn.tsx`, `client/slice.tsx`, `client/test/engine.test.tsx` | LN106 (data) |
| fight | `client/table.tsx`, `client/fight.tsx`, `client/course.tsx`, `client/gestures.tsx`, `client/test/fight.test.tsx`, `client/test/rendered.test.tsx`, `client/test/light-leaves.test.tsx` | LN106, LN107, T4-drive-op, T4-road-ops, T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks, T5-fold-chip, T5-alone-line, T5-ring-half, T3-moves-order |
| pages | `client/views.tsx`, `client/grid.tsx`, `client/bar.tsx`, `client/test/pages.test.tsx` | T4-pack-names (with fight and words) |
| look | `client/art.tsx`, `client/skin.tsx`, `client/glyphs.tsx`, `client/test/look.test.tsx`, `docs/yard/delve/style/packet-voxel.md` | LN108 (the drawing) |
| motion | `client/beats.tsx`, `client/test/beats.test.tsx` | T5-loosed-beat |
| frames | `client/facts.tsx`, `client/test/facts.test.tsx` | T5-frames-starter |
| words | `client/index.tsx`, `client/intro.ts`, `client/test/words.test.tsx` | T4-tier-names |
| screens | `games/delve/art/screens.ts`, `games/delve/game.json`, `docs/yard/delve/style/references.json`, `art-runs/yard-delve/final/voxel/screens/**`, `art-runs/yard-delve/final/voxel/scenes/**` | LN49 (manifest), LN68 |
| built | `games/delve/art/built/voxel/**`, `games/delve/style/poses.json`, `art-runs/yard-delve/raw/voxel/**`, `art-runs/yard-delve/final/voxel/*` (files only, never `screens/` or `scenes/`), `art-runs/yard-delve/style/draft-1/**/*.json`, `art-runs/yard-delve/style/draft-2/**/*.json` | LN69 |

### engine

- **`turnOf`** fills the new fields:
  - **`after.onFace`** (LN106): the uid standing on `course.blocks[len - 1]` in the forecast's `after` state.
  - **`idle`**: an `alone` fire carries `right` from the event's n.
  - **`beside`**: from the course view's `beside`, each with its card and its fires (`Fire.at === -1`) in the Work
    as laid.
  - **`scales`**: for each scaler in the row, on a block or beside the course. The count and what it gives come from
    `standing.ts` (`driveTimes`, `foldSteps`, `temperTiers`) on the course as the forecast's Work fires it. `counts`
    is true for the one Fold or Temper whose fire changes something in that Work, which is read from the Work's own
    events (`about`). `work.ts` does not export `foldNow`. If the events cannot name it, file an ask to gameplay to
    export it, and do not copy the rule.
- **`engine`** compiles against the new ops.
  - `marks` (LN25) still names each card of a Work, and `opening` stays.
  - Names follow the pack.
- **Tests** (`test/engine.test.tsx`):
  - With Light the Room or a Lampstone laid on the meadow's face, `onFace` matches what the forecast's Work leaves
    there.
  - Temper laid left of a Swing Through and a Drive Home gives `alone` with `right` 2.
  - A Fold with two walls standing has `count` 2 and the module's step. With two Folds, exactly one has `counts`.
  - Drive Home with two Cairns standing has `count` 2 and `times` equal to `driveTimes`.
  - Keys recorded from a new run on LN109's starter replay to the same final state.

### fight

- **`opLine`** covers every `CourseOp`, and `tsc` makes the switch exhaustive (LN107: the page goes blank whenever
  Drive Home is drawn).
  - Drive Home: a hit times its Cairns (`cairn`).
  - The Fold: a wall mend times its walls (`wall`).
  - Temper: a tier times its worked edges (`edge`).
  - The sentence is in the hover. A laid or standing scaler shows its `Scale` (`VALUE.scale`).
- **Beside the course** (T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks):
  - Each `Beside` is drawn by its own `look.built(...)`. Light the Room shows its number (`VALUE.besideN`), and Temper
    shows its tiers this Work.
  - `fireMarks` is keyed by uid, so three things beside the course are three marks inside the window.
  - Light the Room is `light-room`, never `lamp` and never the crystal of Temper or Struck Lode (LN108).
- **The Fold's chip** (T5-fold-chip):
  - A spike chip shows a number only for a thing that grows.
  - A standing Fold shows its walls and its step.
  - The Fold that does not count is marked as not counting.
- **Other course changes:**
  - **`alone`'s line** says "nothing to its right" only when `right` is 0 (T5-alone-line). Otherwise it says that no
    card to its right is one it changes, and for Temper it names the edges.
  - **The rings** draw `noise.heard` (T5-ring-half).
  - **`faceCover`** reads `turn.after.onFace` (LN106). Apply `fix-face-cover.patch` and add the test from
    `test-light-leaves.patch`. The test must fail without the fix.
- **A foe's moves in order** (T3-moves-order, LN53, LN67):
  - With `EnemyView.moves`, the foe's tip lists its moves in order.
  - The next move is marked when it is read and unmarked while it is unread.
  - A foe that picks at random says so.
  - The words go behind a hover (L74).
- **Figure size** (`screen.figure-size`, L57-figure-size): at every size of the grid, the tallest figure the stage
  stands is at least `FIGURE_LEAST` of the screen's drawn height. Import it from
  `harness/checks/screen/figure-size.check.ts`; it is half the figure band. Use the voxel heights in
  `art-runs/yard-delve/final/voxel/manifest.json` (`stage`, `characters.*.height`) for `StageFigure.height`.
- **Names and words:** openings, place names and foe counts follow the pack (T4-pack-names). The Work control keeps
  its plain word (L61, `screen.dress`).
- **LN39 (2):** `fight.tsx`'s own `useGlide` goes.
- **Tests:**
  - `test/fight.test.tsx`: layout and figure size at the five sizes; three things beside the course make three marks
    inside the window; every `CourseOp` has a glyph line.
  - `test/light-leaves.test.tsx`: from the patch.
  - `test/rendered.test.tsx`: every test still means what it meant, on the new names and LN109's starter.

### pages

- **The run page as a place** (B5.27-run-page, LN46's screen part): the leads board is drawn over the voxel run
  section (`RUN_ART`, which the look's art table serves from `art-runs/yard-delve/final/voxel/bg.run.section.webp`).
  - Each open way is a face ringed on the section, with its foe.
  - Every other face is shut rock (`shut`), with no control.
  - The way taken (`dug`) and where Wren stands are shown.
- **The harder way** (`screen.harder-way`, B5.24-harder-shown):
  - It carries the game's word for an elite as an attribute (for example `data-way="elite"`) and the plain word
    "Harder" on its face, with its `pays` beside it.
  - `pays` comes from `payOf` and `payWords` (`packages/sim/src/fight-pay.ts`). Import them if the client's build
    takes them. If it does not, file an ask to the harness, and do not copy the rule.
  - Draw no `data-stop` or `data-path` attribute. Delve declares no map, and `screen.map-shows-ahead` fails a page that
    draws stops while the game declares none.
- **One choice:** if a run page offers one way on and nothing else, it is a page with one choice (WORDS.md rule 8,
  LN46). That is the run layer's (A1). File an ask to gameplay and do not hide it.
- **`grid.tsx`:**
  - Count the King's Folk as a plural ("three of the King's Folk", T4-pack-names).
  - Name no old place or foe.
- **The reward page** keeps the forge (r7). A boss's relic choice is drawn with the shell's `ThingOffer`, as the
  template draws it.
- **Tests** (`test/pages.test.tsx`):
  - The harder way carries the mark and every word of its `pays`, and a plain way carries neither.
  - Shut faces have no control.
  - Every legal action on a run page has a control.

### look

- **The voxel look**, the pick being the whole screen built (`packet-voxel.md` sections 1 to 4, 8 and 9).
  - `FINALS` names `art-runs/yard-delve/final/voxel/*.webp`. A glob through the build is allowed if vitest and every
    node tool that imports `art.tsx` still load it. Otherwise list the files, and the integrator adds the built
    unit's finals.
  - Backdrops are the plates: `bg.meadow.night` (the meadow), `bg.caves.stair` (the caves) and `bg.oldcountry.hall`
    (the Old Country). The run's section, `bg.run.section`, is served under `RUN_ART`.
  - The art table serves `panel/<id>` and `relic/<id>`.
- **The stage table:**
  - Poses are idle, attack, contact (where built), hit, recover and defeat.
  - Hit and defeat looks follow packet section 9 and the shell's `DefeatLook`.
- **The code drawings:**
  - The course's blocks are flat-colour cubes in each place's lit stone, with no keyline.
  - The seam is one vein of its metal.
  - The cut face under the stage is drawn in the place's strata, with the last stratum in the place's own ground
    colour.
  - Built things: a drystone wall, flat or standing; a Lampstone; Light the Room; Temper; Struck Lode; a spike; a
    Cairn. Every one differs at a glance (LN108).
  - Rings may be part rings.
- **Stand-ins** for a figure with no final are cube-built silhouettes in the packet's palette. LN48 withdrew LN9's
  rule against box creatures, and nothing of the one game's look is used (LN7).
- **The skin** uses the packet's inks, with no orange or near-black lead (LN9) and Wren's mustard on Work.
- **The glyphs:** every `GlyphName`, including `light-room`, `cairn`, `edge`, `shut` and `relic`. Intents follow
  packet section 8: a falling pick-head for a hit, three stones for Guard, a horn for the call, a shut eye for unread.
- **The packet:** prove the catalog reads `packet-voxel.md` by `art.style` (LN31 (1)). Add a line for any furniture
  this round draws that the packet lacks.
- **Tests** (`test/look.test.tsx`):
  - Every glyph is drawn.
  - Every final named exists, and every final in `final/voxel` is named.
  - Every enemy of the pack draws its poses as finals or stand-ins.
  - Every `BuiltLook` draws differently.

### motion

- **`beside`:** a `card` beat from `block:<at>` to `ZONE.beside` (T4-beside).
- **Fires at -1:** each thing beside the course fires on its own beat at the Work's start, before block 1.
- **`loosed`:** a beat on Struck Lode's block for the ore it shakes loose (T5-loosed-beat).
- **Removed:** `HOLD.lastFall` goes (LN49). The OFF hold rule of LN39 (1) stays.
- **Contact:** uses the voxel `contact` pose where it is built.
- **Test** (`test/beats.test.tsx`): a Work on LN109's starter, with a Lampstone moving beside the course and a Struck
  Lode shaking ore loose, gives each beat in order. At OFF, every blow's `at` is at least its attack's.

### frames

- **The script** reads LN109's starter (T5-frames-starter).
  - The opening is a real new run.
  - Each moment that needs a card the starter lacks enters its fight with a deck of its own (`enter(..., { deck })`)
    whose first hand deals that card.
  - Keep every r7 frame id whose moment still exists. Add the `FRAME` ids, the `COMPOSED` frames (one each) and one
    intro frame for each `Intro.screens`, tagged `intro` and `intro-screen:<n>` (`screen.intro-pictured`).
  - `run-elite` is a run page that offers the harder way beside a plain one.
- **`truth`** gives `VALUE.besideN` and `VALUE.scale` wherever the page draws them. **`figures`** stays.
- **Test** (`test/facts.test.tsx`):
  - `missed` is empty.
  - Every `COMPOSED` and `FRAME` id is made once.
  - The intro has one frame for each screen.
  - Every save loads.
  - `truth` covers every value field the frame's turn has.

### words

- **`intro.ts`** follows story section 8, written as three `Intro.screens` (B5.24-intro-pictured, LN47, LN68):
  - Each screen is `panelKey(INTRO_PANELS[i])` with a line or two.
  - `who` and `doing` are a newcomer's answers.
  - The lines are rewritten to WORDS.md, as their speaker says them, with the King's one line (LN34).
- **`index.tsx`:**
  - Glossary words: the tier line is read from `TIER_NAMES` or `tierName` (T4-tier-names); Guard, width, a thing
    beside the course, the Cairn, a worked edge, the King's Folk.
  - The title and hook come from the manifest only (LN12).
- **Test** (`test/words.test.tsx`):
  - The intro has two or three screens, each with one or two lines.
  - Every picture key is one the art table serves or stands in for.
  - No string names the old story, a rule id or the workshop.

### screens

- **`games/delve/art/screens.ts`:**
  - It photographs `compose:<name>` frames into `final/voxel/screens/`. It already reads `art.style`.
  - It composes each `intro-screen:<n>` frame whole into `final/voxel/scenes/`.
  - It closes every browser and server it starts, and holds `slots.browsers`.
- **`game.json`:** add `"screens": "yard/games/delve/art/screens.ts"` to the `art` block (LN49). No other field of the
  manifest changes.
- **References** (LN68): run
  `node tools/art/check/record.ts --style-screens ../art-runs/yard-delve/style/voxel/screens --into ../docs/yard/delve/style/references.json --what "<the voxel style's own composed screens>"`.
  Record the scenes with `--carry-scenes` until the owner accepts a scene of the game.
- **Proof:** prove the tool on the lane's build with `--tag page:fight --limit 1 --out <scratch>`. The final screens
  are the integrator's.

### built (one small batch)

- **First**, run `python3 tools/art/paths.py fix ../art-runs/yard-delve` (LN69). Its 64 files are all under
  `style/draft-1` and `style/draft-2`.
- **Then**, through `pnpm art:build --game delve` (the built route, which spends nothing from the image plan), in this
  order:
  1. `panel.intro_dusk`: the felled tree, the pick, the door in the hill and the lampstone. It is a scene from the
     existing props and figures.
  2. `panel.intro_night`: the crag out of its hole and the King climbing after it.
  3. `char.delve_tor.<pose>`: the Great Tor, Act 1's boss, "a crag with shoulders, which falls into blocks", in
     idle, attack, hit, recover and defeat.
  4. `char.delve_thaw.<pose>`: The Ice Cave's elite, the harder second fight.
- **The pose plan:** add each figure to `games/delve/style/poses.json` and to the built folder's `poses.json`.
- **Check:** run the art check on the batch before anything is kept, and open every picture.
- **Leave alone:** after `art:build`, confirm that `final/voxel/screens/` and `final/voxel/scenes/` are as they were.
  If the tool touches them, that is an ask to the harness.
- **Report:** list every picture not made, and the packet lines that the new figures need (section 5), for the look
  unit's file.

## The order

1. **All nine units at once.**
   - No unit waits on another's code: each one codes against `shape.tsx`.
   - The frame ids that tests read are `FRAME`, `COMPOSED` and r7's ids.
   - The built and screens units touch no client file.
   - The screens unit's browser proof takes the one browser slot.
2. **The integrator**, from `yard/`:
   1. Gets `tsc -p games/delve/client` and the tests' own project clean, and the client suite green, with
      `light-leaves.test.tsx` red without its fix.
   2. Adds the built unit's finals to `FINALS` if the look unit did not glob them. Adds the built unit's packet lines.
   3. Runs `pnpm gfx --game delve`, then `pnpm gfx:input --game delve`, on one build.
   4. Runs `node games/delve/art/screens.ts` on that build.
   5. Runs the cold read: `node harness/readers/stage.ts --game delve --question words`. What
      `words.cold-read-list` lists is the fixer's.
   6. Runs `pnpm yard check --stage T7 --game delve`.
   7. Answers each closed ask: `pnpm yard ask --game delve --answer <id> --by T7 --how "<what was done>"`.
3. **The build to play:**
   - Build it with `pnpm client:build --game delve` into `packages/shell/dist/delve/`.
   - Serve it from `yard/` with `node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4860`. The
     owner's play servers hold ports 4832 to 4850.
   - The lookers play it by mouse at 1440x900 and at 1024x768.

## What I kept from r7, and why

- **The engine's shape:** the row in the client's state, lay and lift as undoable steps, and one Work. The mechanic
  did not change its turn. The owner played it and asked for no Undo while a card can be lifted (LN43).
- **Every r7 fixer's ruling** that names a rule still in force: Guard's line, the opening's act title, the reward's
  next fight, the forecast on tags, the hand at 8 blocks and 10 cards at 1024 (LN37 (5)).
- **The leads board as the run page's data**, until A1 builds the story's layer (LN28). Only its drawing changes
  (B5.27).
- **The screens tool's method:** the client's own frames, photographed. It already reads `art.style`.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The client draws the style's pick, the whole screen built: the plates are the backdrops, and the course and the cut face are drawn in code as cubes | The asked step: built figures on rooms drawn in code | T6 r5 and the packet section 2 name "the whole screen built" as the pick; LN48 asks for the voxel world | `look.backdrop` returns the code-drawn rooms |
| One small built batch: two intro pictures, the Great Tor and the Thaw; every other figure a stand-in | All stand-ins with G1 building the cast; or all of Act 1 now | The brief allows one small batch. The built route spends nothing from the image plan. Every Act 1 ends at the Tor, and the owner's first run died there (LN42). The Thaw is the harder second fight. Two of the intro's three pictures are missing | Drop the batch, or widen it in the built unit |
| Light the Room is drawn beside the course after its Work, with a look and glyph of its own | LN108's words, "a light that keeps its block" | The rules changed after LN108: since T5 r8 it leaves its block (ask T5-lightroom-leaves, `standing.ts` `goesBeside`). LN108's lasting point, telling the two lights apart at a glance, is kept | The mechanic stage puts it back on its block, and `builtLook` follows |
| The harder way's mark is an attribute holding the game's word for an elite, with "Harder" as the visible word and its pay beside it | The visible word "elite" | Packet section 8 says "Harder" with its pay by name. The check reads an attribute as a mark, and "elite" on screen reads as the workshop's word | Show `Words.eliteLead` on the face |
| The run page is the leads board drawn as the voxel section: open faces, shut rock, the way dug | A branching map with stops (core `MapRules`) | That is A1's run layer (LN28, LN46). A map drawn without being declared fails `screen.map-shows-ahead` | A1 declares a map, and the pages draw it with `RunMap` |
| No pay is invented for elites: the page draws `payWords` only, and ask T7-elite-pay goes to A4 | Draw "better odds" or the 30 gold | The check does not count odds as seen, the gold cannot be spent, and what elites pay is content (LN45 (3) is A4's) | A4 pays elites a seen thing, and the page draws it with no change |
| Composed screens: a fight in each of the three places, the widest course, and the run page | Fights only, as r7 had | B5.27 asks for the run page as a place, and the style stage composed "the run" as well | Drop `run` from `COMPOSED` |
| `Material` is retyped to the tier names and lampstone; the print's materials are dropped | Keep the print's eight | The ore's tiers are named `TIER_NAMES` (T4-tier-names), and the voxel packet draws the seam's metal by tier | Widen `Material` |
| `rendered.test.tsx` belongs to the fight unit | Split it across the units | It is one file, most of it is the fight page, and a file has one owner | The integrator moves tests between files |

## Asks

- **Filed to gameplay for A4:** T7-elite-pay. Every delve elite pays nothing a player sees beyond a plain fight, so
  `screen.harder-way` fails on content.
- **This stage closes:** the 14 open asks to graphics, assigned in the table above: T3-moves-order, T3-lamp-beside,
  T4-drive-op, T4-pack-names, T4-tier-names, T5-alone-line, T5-ring-half, T4-road-ops, T4-beside,
  T5-lightroom-leaves, T5-frames-starter, T5-beside-marks, T5-loosed-beat, T5-fold-chip. None of them has a stage
  named, so none of them blocks the end. The integrator answers each one.
- **Units file asks when they need one:** engine (exporting `foldNow`), pages (`fight-pay.ts` in the build; a run
  page with one choice), built (`art:build` touching `screens/`).

## Late notes

I read them at the start, at each append to my notes, and before finishing: LN1 to LN111, with no new rows.

- **Taken by the plan:**
  - LN1, LN17: the recipe and the harness, with gaps filed as asks.
  - LN4, LN16, LN48: the voxel block world, in look, screens and built.
  - LN7, LN9, LN12: names and inks.
  - LN21: the decisions above.
  - LN22: the built batch, which spends nothing from the image plan.
  - LN25: engine.
  - LN31: packet, asks and first fight.
  - LN33, LN34, LN47, LN68: words, screens and built.
  - LN37, LN39: fight, motion and frames.
  - LN43: lift until Work; moves in order.
  - LN49: screens and motion.
  - LN53, LN67: moves in order.
  - LN69: built.
  - LN87: the beside event and the face.
  - LN106, LN107, LN108: engine, fight and look.
- **The rest** are other stages' rows, each listed with its reason in the result.

## Open

- **`screen.harder-way` fails on content** until delve's elites pay a seen thing (ask T7-elite-pay, A4's).

## Left

- Every unit's work, and the integrator's steps.
- The cold read, the lookers' play at two sizes, and a dull turn reported as a finding.
- The cast beyond the built batch: the stone, the Digger, the bear, Act 2's and Act 3's kinds without models, Keld's
  other poses and the act-seam pictures. These are G1's (LN22, LN47), and they are stand-ins in the packet's palette
  until then.
- The run layer of the story (the house, your own tunnels, a boss's day going straight to its fight): A1's (LN28,
  LN46).
- The ending's panels: A1's (LN40).
