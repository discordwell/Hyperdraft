# T7 r9 p0: unit-4-look

The look unit of round 9's slice of `delve`. Lane `yard-trunk-lanes/words`; paths below are from its `yard/` folder
unless they start with `docs/` or `art-runs/`. Nothing is committed.

## What was done

The client now draws the voxel packet (`docs/yard/delve/style/packet-voxel.md`), the pick being the whole screen built.

- **`games/delve/client/skin.tsx`**: the skin `voxel`.
  - The inks are the style's own, from `compose/screens.py` and `palette.vox`. Four of them sat in the orange band
    (the crown's gold, a lit eye, the coin, Work's foot). The built keyline was near-black at L* 19.7. Each of these
    moved one step, and the line that defines it says why.
  - The furniture is flat dark slabs of low colour. Every button is in Wren's mustard. Every health bar is rose. A
    struck figure flashes toward pale rime.
  - New tokens: `--game-metal-<tier>` for each `TIER_NAMES` metal, and `--game-<place>-course`, `-lip`, `-under` and
    `-sky`. The ink names that other files read are kept: `key`, `paper`, `azure`, `roseLight`, `gemLight`,
    `slateLight`.
  - Letters: Arial Rounded MT Bold for titles, numbers and Work, with its line box set to hold its capitals (cap
    0.728, ascent 0.86, descent 0.14). Avenir Next for words.
- **`games/delve/client/glyphs.tsx`**: all 57 `GlyphName`s, redrawn.
  - Intents follow packet section 8: a falling pick-head, three stones for Guard, a horn for the call, a shut eye
    for unread.
  - New this round: `light-room` (a framed pane of lampstone, "Growing light", never the Lampstone's block), `cairn`,
    `edge`, `shut` and `relic`.
- **`games/delve/client/art.tsx`**:
  - **The finals.** `FINALS` reads `final/voxel/*.webp` through vite's `import.meta.glob`. The build, vitest and the
    shell's node loader (`packages/shell/node/load.ts`) all run the client through vite. When the built unit's batch
    (the Tor, the Thaw, `panel.intro_dusk`, `panel.intro_night`) landed mid-round, it was served with no line added.
  - **Backdrops.** `look.backdrop(place)` is the plate's own key: `bg/meadow/night`, `bg/caves/stair`,
    `bg/oldcountry/hall`. `RUN_ART` serves `bg.run.section`, and the table serves `panel/<id>` and `relic/<id>`.
  - **The stage.** A figure plays every pose the style built for it, in the shell's order (idle, attack, contact,
    hit, recover, defeat). A figure falls into its defeat pose; then a stone thing turns to stone and the rest fade.
  - **Drawn in code.**
    - The course's blocks are the place's lit stone with no keyline.
    - The seam is one vein in its metal's ink, with a keyline and a shadow, so lake-iron reads on the Stair's teal.
    - Rime is a toothed cap and a frost star.
    - Rings draw `heard`, and a part ring is drawn as its arc.
    - All eight `BuiltLook`s differ at a glance (LN108).
    - `cutFace(place, block)` draws the ground's strata under the stage, with the place's `under` ink to the foot.
  - **Stand-ins** are cube grids in the palette, a head being a rounded mass with its eyes in relief (LN48). There
    are eight families. Places, the run's layer, panels, relics and cards also have stand-ins in the palette.
  - **Removed**, because nothing is drawn in code there now: `hallSun`, `FLOOR_PX`, `PLACE_MATERIAL` and
    `materialOfMetal`. The fight unit has already dropped its `hallSun` test.
- **`games/delve/client/test/look.test.tsx`**: 30 tests, green.
  - Every glyph is drawn and unique, and the intents follow packet section 8.
  - Every final in `final/voxel` is named and loads its own file.
  - Each place stands on its plate. The intro's pictures are served.
  - Every foe draws its poses as finals or as stand-ins, and stand-ins are cubes in the skin's inks.
  - Every `BuiltLook` differs in every place, and Light the Room's glyph is not the Lampstone's.
  - The vein carries its metal. The cut face carries its strata. Part rings are drawn.
  - The skin's contrast holds, and no ink is near-black or orange.
  - The art catalog reads the packet under the manifest's style (LN31 (1)).
  - Planting the LN108 fault (Light the Room drawn as the Lampstone) fails 3 of the 30.
- **`docs/yard/delve/style/packet-voxel.md`**: the opening now says that the client draws this packet. Section 8
  gains "What the slice's client adds", which lists what is built on the course, frozen blocks, the vein, the noise,
  the roads' marks, buttons, health, rarity, letters, a hit and a fall, and stand-ins.

Checks, all on this lane's tree:

- `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.
- The look tests: 30 of 30.
- The shell's colour lint (`packages/shell/test/theme.test.ts`): 5 of 5.
- The catalog proof prints `style voxel | packet docs/yard/delve/style/packet-voxel.md | recipe voxel`.
- A scratch vite build of `art.tsx` emitted all 57 finals under hashed names, and the bundle names them.
- Every drawing was looked at by eye, on sheets rendered in the seat's scratch folder.

## What I kept from r7, and why

- **The art table's shape.** It names finals by their art-run names, and the wiring check asks for them by
  `callOf`.
- **The skin rulings.** A plate is drawn with no box in the figures' band (r7 fixer, looker-screen 1). The run bar
  is in a muted slab (`BAR_INK`). The display face's line box holds its capitals. The foes' marks each carry an ink
  of their own beside the keyline. The width glyph draws one block in `slateLight`.
- **`figureAspect` and its measured table.** Measures are added for the Tor (0.783) and the Thaw (1.253), with the
  shell's alpha threshold (over 16).

## For the other units (the integrator wires these; none is a shape change)

- **fight.**
  - Draw `cutFace(place, block)` from the stage's foot to the page's foot, behind the plates, the course and the
    hand. As read at the end of this unit, `fight.tsx` does not draw it.
  - Paint the hand's band `var(--game-<place>-under)`, or let the cut face show through. Today the band is the one
    slab `--game-band`, which the run bar shares (`BAR_INK`).
  - Already taken up by the units while this one worked: `course.tsx` draws each thing beside the course by its own
    `look.built`, and `bar.tsx` reads `--game-metal-<name>`.
- **integrator.** A figure final added after this round needs its `FINAL_ASPECT` line in `art.tsx`. The look test
  fails until the line is there. The measure is the idle's alpha box over 16, w/h, which a five-line PIL script gives.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Arial Rounded MT Bold for display and numbers, Avenir Next for words | Keep the print's Rockwell and Gill Sans | Packet section 7: "a rounded sans" in place of pixel lettering. The composed screens use these two faces | Put back the print's faces in `skin.tsx` `fonts` |
| Every button in Wren's mustard | Only Work in mustard, every other button a slab | The composed screens draw Work and "Dig on" in mustard (L61) | `button.fill` to `INK.panel`; the fight unit colours Work alone |
| One rose health bar for every figure | r7's ink for each owner | The composed screens the owner judges draw all of them rose | Set `plate.health` per owner |
| Rarity by the shell's printed corner (azure, rose) | The packet's lozenges on the top edge | The shell's corner carries the rarity's tooltip (L74). Lozenges belong with metal frames, which wait on ask T7-card-metal | Write `skin.card.rarity` |
| Defeat: stone things to stone, the rest fade | The print's ink and split | Packet section 9: the defeat is the figure's own built pose. Ink and split are the print's | Change `DEFEAT` in `art.tsx` |
| `FINALS` by glob | One line for each final | The architect allowed it. All three loaders run through vite. The built batch landed mid-round and was served | List the files |
| The backdrop key is the plate's final key (`bg/meadow/night`) | Keep `room/<place>` mapped to the plates | One key for the picture and its stand-in, which the wiring check can read | Map `room/` keys in `placeOfKey` |
| Light the Room's glyph titled "Growing light" | "Light the Room" | Glyph titles are sentence case (the test's rule), and it names what the player sees grow | Allow the card's name in the title rule |

## Asks

- **Filed, to harness: T7-card-metal.** The shell strokes an uncommon or rare face in its rarity's ink over
  `--card-frame`, so such a card can never wear its metal (packet section 8). Until it is answered, every frame is
  drawn in the keyline's ink.

## Open

None of this unit's own.

## Left

- **Card frames in their metal, and the rarity lozenges.** They wait on T7-card-metal.
- **Wiring `cutFace` and the band of each place** under the stage: the fight unit or the integrator.
- **The art check's band reading** on the composed screens (`art.screens`): the integrator's, after `pnpm gfx` and
  the screens tool.
- **The cold read of the glyph titles**, which a player reads ("Growing light", "Worked edge", "Shut", "Relic",
  "Harder fight"): the integrator's run of `words`.
- **Stand-ins** for the figures still unbuilt: the stone, the Digger, the bear, Act 2's and Act 3's kinds. These are
  G1's (LN22, LN47).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN111, with no new rows. Taken: LN1,
LN4, LN7, LN9 (as LN48 amends it), LN16 (1) and (2), LN17, LN31 (1), LN34, LN37 (3), LN47 (serving), LN48 and LN108.
Every other row is another stage's or another unit's, each with its reason in the result.
