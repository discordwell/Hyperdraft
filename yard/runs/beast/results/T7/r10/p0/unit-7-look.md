# T7 r10 p0: unit-7-look

The look unit of the architect's plan (`run/results/T7/r10/p0/architect.md`), in the graphics lane. All work is
uncommitted in the lane. Paths are from the lane's root.

## What is in the lane now

**The finals, restored from `beast-v0.5` (`d6710594b`; decision 4).** They were written to the working tree only, with
LFS smudging on, and the index is untouched.

- 21 added and 8 changed pictures under `art-runs/yard-beast/final/gloss/`:
  - the eleven room plates `bg.cells.*`;
  - the drain hands and the thing with a thousand eyes (four poses each), and the office guard caged;
  - the intro's second picture;
  - LN28's repainted attacks, by the Counting Man's and the Thing from the Bottom's four poses.
- Also `final/gloss/manifest.json`, `yard/games/beast/art/tables.ts` and `art-runs/yard-beast/catalog/gloss/jobs.json`.
- Every file is a real picture, not an LFS pointer, and every pose the manifest names is on disk.
- Not restored: `raw/`, `rejected/`, `batches/`, `jobs/`.

**The 3D stage (LN367).**

- `yard/games/beast/client/skin/world.ts` is byte for byte the tag's.
- `skin/cast.ts` is the tag's, with one section appended: `makeFallen`.
- `skin/theatre.tsx` is the tag's, except that its cast sends `fallen/<role>` to `makeFallen`. It exports that cast as
  `cast`, for the test.
- `stage.renderer` is `Theatre`. The shell keeps the 2D stage.

**`yard/games/beast/client/art.tsx`.** Round 1's file is ported onto the cage.

- The pen's `heldDoor` is gone.
- Round 1's shut cage is now `look.cell`.
- `look.cage` is new: the open cage. It has the cell's base and top, four thick bars apart, its gate swung open on the
  right, and his pink tag. It carries `data-cage="open"`.
- `fallen/<role>` has a stand-in in code: a person lying on their back, head left, out cold with crosses for eyes, and
  nothing of a wound. The three roles are told apart:
  - D-class: a sage jumpsuit with a number;
  - scientist: a white coat and a dropped clipboard;
  - soldier: slate-blue uniform and a helmet rolled off.
- A fallen person has one pose, `idle`, the defeat look `stays`, scale 0.2 and reach 1.17 per unit of height. A final
  `char.fallen_<role>.<pose>` is drawn once the 3D redo paints one.
- Each of the cage's 15 trophies has a stand-in of its own. Round 1 had five and drew the rest as one cup.
- `CARD_FINAL` names A Hundred Days by the cage's id (`beast_hundred_days`).
- `LIFTS` (empty) is kept for `views.tsx`.
- Everything else is round 1's: the rooms, the scenes' people and props, the plan, the face, the tally and the camera.

**`skin.tsx`.**

- It is round 1's gloss, unchanged in its inks (LN192).
- The Loud slot's tooltip states the cage's rule: "Once it has done its job, everything not shut in takes N Fright, in
  the cage or out", and "It frightens nothing" for a quiet card. The cost slot carries the Loud only if the fight's
  table puts it in the face's `cost`, as round 1's did. The cage's own card cost is always 0.
- New: `CHALK` = `PALETTE.chalk`, his pink, as a colour string.

**`glyphs.tsx`.** It draws every name of the shape's closed `GLYPHS`:

- The pen's glyphs are gone.
- New glyphs: quiet, short (in the hazard yellow, never red), noise, chalk, power, hold, pick, cornered, spooked,
  starstruck, gift, call and cell.
- I also added `calm` (see "Asks to the shape").
- I rendered every glyph on paper and on the deep green and checked them by eye.

**`yard/games/beast/art/tables.ts`.** For the 3D redo (LN193, LN208), it now lists:

- the fallen, as cast `fallen_dclass`, `fallen_scientist` and `fallen_soldier`, each with one lying pose and words
  that ask for no wound and no blood;
- every case's room as `places["bg/case/<case id>"]`. Each entry is the room in the Deep Cells' paint with LN204's
  damage: a door off one hinge, claw scratches, a strip light hanging by its wires, a dented cabinet, dropped papers and
  a scorch mark. It has no blood and no body.

## Checks I ran

- **`test/look.test.tsx`: 33 tests, all pass.**
  - Glyphs: drawn in the skin's inks; the red only on `hard`; his pink only on his things.
  - The finals and backdrops are named, and every final the tables name is on disk.
  - Every thing has idle, attack, hit and defeat.
  - The fallen in 2D and 3D, and the redo's listing.
  - The open cage and the cell, the drawings' inks, the plan's rows, and the skin's contrast and leads.
- **Regression tests, each shown to fail without its fix:**
  - A Hundred Days had no picture on the cage's pack, because round 1 named it by the pen's `beast_day_hundred`.
    Reverting the key fails the card test.
  - The 3D cast drew any key it did not know as the Counting Man, standing, so a fallen person would stand in the room
    as a second boss. Setting the theatre's cast back to `makeCast` fails the fallen test.
  - The test of the finals on disk names six restored finals, so it fails on the trunk's art run.
- **Typecheck:** `tsc -p games/beast/client` and `-p games/beast/client/test` are clean for the whole client as it
  stood.
- **Colour lint:** the shell's colour-lint patterns find nothing in my files.
- **The 3D fallen, in a browser:** one browser job under the browser slot, closed after. Each role reads as a person
  lying on the floor beside the Beast and a moth. The picture is in my scratch folder.
- **The handoff:** `pnpm art:handoff --game beast`, written into my scratch only. It names the 13 new keys: the
  restored poses, the intro's second picture and the three fallen with their words.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The fallen in 3D are a plain person rig laid flat, one rig in three role colourings, still | The office guard rig laid flat for a soldier (the architect's example) | The guard rig holds a catch net, and its sleeves track the net, so laid flat it reads as a guard asleep with his net. The other two roles have no human rig to borrow. | Route `fallen/soldier` to `makeCast("enemy/office_guard")` and lay that root flat in `skin/theatre.tsx` |
| `cast.ts` and `theatre.tsx` are not byte for byte: one section is appended, and one line routes the fallen | Byte for byte, with the fallen drawn as the boss | LN367 and the architect's "in the 3D cast, the nearest rig laid flat". Codex's code is unchanged above the new section. | Drop `makeFallen` and the routing line |
| `CHALK` is a colour string | An object of the chalk's three inks | The shape says "his pink chalk", and the dress already reads `PALETTE.chalk`. | Change the export |
| The room words wait on the harness (ask `T7-handoff-place-words`); the case plates are not planned as pictures to force the words in | Plan every `bg/case/*` as a table picture so the handoff carries the words now | The tables say "every ground is drawn in code" (`drawn.place`, the style's). Planning places would contradict that, and it would do by hand what the handoff should do (B5.18). | Add place pictures in `artTables` |
| More trophy stand-ins (15, one each) | Round 1's five and a cup for the rest | A looker read two alike trophies in the bar as one control (T7 r3). The cage's pack has 15. | Cut back to the cup |

## Asks to the shape (the integrator's file)

1. **Add `"calm"` to `GLYPHS`.**
   - The cage keeps a `calm` operation (Duck, Hold Still) and a `calmed` beat. Duck's calm is LN153's answer, which must
     show on the screen.
   - `glyphs.tsx` draws it now as type `DrawnGlyph = GlyphName | "calm"`. The set is still a `GlyphSet`, and nothing else
     changes.
2. **`CHALK` is a string**, as noted under Decisions.

## Asks filed

- `T7-handoff-place-words` (to the harness). `tools/art/handoff.ts` gives a place the tables' words only when the tables
  plan that place as a picture. Beast draws its grounds in code, so the rooms and LN204's damage are in the tables but
  print as "none yet" in the handoff.

## For the 3D redo (LN193, LN200, LN208)

**Drawn in code until the redo:**

- the three fallen roles (`char.fallen_<role>.idle`);
- the open cage and the cell (drawn by the page over either stage);
- every trophy without a final;
- every card without a final;
- the office chair, the rat swarm and the Hall Monitor (2D stand-ins).

**Words only in the tables:** the battle damage of every room (LN204). Neither the 2D plates nor the 3D world show it.

## Late notes

There were 115 rows at each read, LN6 to LN383. Each is listed in the result.

## Done and open

**Done:**

- The finals, manifest, tables and catalog are restored.
- The 3D stage is in, with the fallen laid flat.
- The art table, skin and glyphs are on the cage.
- The tables list the fallen and the damaged rooms.
- The look tests and the two regression tests are in.

**Open:**

- The rooms' damage words reach the handoff only once `T7-handoff-place-words` is answered.
- `"calm"` is outside the shape's closed list until the integrator adds it.

**Left for the integrator:**

- the handoff written again;
- `pnpm gfx` and the stage sample;
- the gate and the cold read.
