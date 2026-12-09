# T7 r1 p0: unit-4-look

The look unit of the slice of `delve` (*The Buried Sun*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`), on
1158de378. Uncommitted. Paths are from the lane's `yard/` folder.

**In one line.** The client now draws in the print. `skin.tsx` holds the packet's inks and each place's ground. `art.tsx`
names all 34 finals, the wolf's three among them, and draws each place's room, the course's blocks, built things and
rings in code. A foe with no final gets an organic silhouette. `glyphs.tsx` draws all 49 glyph names. The unit's own
test passes 15 of 15.

## What I built

| File | Exports | What it does |
|---|---|---|
| `games/delve/client/skin.tsx` | `skins`, `print`, `INK`, `GROUND`, `GROUND_MORE`, `DRAW` | One skin, `print`. It holds the packet's inks (section 2, both tables) and each place's ground in four lights: `moon`, `dark`, `lit` and `glow`. The ground values come from kit.py `_grounds('picked')`. The shell's tokens: page ground night blue, keyline indigo, paper slips. Health bars by owner: `hero` sea-glass, `enemy` and `boss` madder rose, `villain` gem violet. The trough is quartz, so sea-glass holds 1.8:1 on it. The faces are Rockwell for display and Gill Sans for body text. The game's tokens are the template's grid names, every ink as `--game-ink-<kebab>`, and `--game-<place>-{face,cut,back,dark,lit}`. |
| `games/delve/client/art.tsx` | `art`, `stage`, `look`, `FINAL_NAMES`, `HERO_ART`, `PLACE_MATERIAL`, `materialOfMetal`, `FLOOR_PX` | `FINALS` names all 34 files in `art-runs/yard-delve/final/print`, `char.delve_wolf.*` among them. A figure is found by its content id (`delve_stone` → `risen_stone`, `delve_eel` → `salt_eel`, `delve_hungry` → `heat_hungry`, `delve_stowe` → `villain`) or by its final's own id. Cards: `delve_pick` → `bluesilver_pick`, `delve_lamp` → `lampstone`, `delve_chisel` → `roots_edge`, `delve_wall` → `salt_wall`. |
| `games/delve/client/glyphs.tsx` | `glyphs` | Every `GlyphName`, drawn in the print as flat inks outlined in `currentColor`. Each title is a plain word: Guard, Used up, Passes walls, Batters walls, Snaps back, Hidden, Dig on. |
| `games/delve/client/test/look.test.tsx` | | 15 tests, below. |

### `art.tsx` in detail

- **Poses.** A figure has `idle`, `attack` and `hit`. It also has `contact` where a contact final exists, so Wren and
  Stowe get it.
- **Hits and defeats.** Every hit is a `flash`, toward pale sky. Defeats follow packet section 8: `stone` for the
  risen stones and the Great Tor, `split` for people (Wren included), `ink` for beasts.
- **Rooms.** Keys `room/<place>`, drawn in code for the stage's size:
  - The Fell: the sky with green curtains and a moon, frost turf with rose heather, a quartz seam, bluesilver in the
    roof, and night violet at the sides.
  - The Salt: crusted salt courses, salt-iron, a lilac band at the sides, the brine's cyan rings, and a crusted floor.
  - The Noon Hall: white stone in running bond, gem-rock and roots-metal at the top corners, and the caged sun on two
    chains.
- **No jump on resize.** A block is the stage's height over 7.5. Columns count from the middle and courses from the
  floor, and each block's marks are seeded by its grid place. So a resize scales the room and never jumps it.
- **The floor.** Its top line is `FLOOR_PX` (8) above the stage's foot. That is where `table.tsx` stands the feet.
- **`look`:**
  - `block`: a carved face with its material's mark: a gouge, azure lenses, three rays and a moss heart, a madder lens,
    a lilac facet or a white vein. A frozen block gets a frost cap and a frost star.
  - `built`: a drystone wall in three courses, a flat wall, a lampstone with its green rings, a gem shard for a spike,
    and a slate block on a post for anything else.
  - `rings`: the noise as rings. The rung rings are madder rose, the rest faint and dashed, with no number.
  - `figureArt`, `backdrop` and `cardArt`, as `shape.tsx` gives them.
- **Stand-ins.** These are organic silhouettes in seven families: person, beast, serpent, shell, crawler, thaw and
  stone. Each foe has its own inks, taken from inks its ground does not use. None is built from boxes (LN9).

## Verification

- `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/look.test.tsx`: 15 of 15 pass. The
  tests check that:
  - every glyph name is drawn as a picture of its own, with a title in words, and "Guard" never "Block";
  - every final in `final/print` is named, and each name's call (`callOf`, as `screen.wired` asks) loads its own file
    (`loadsFinal`), which exists;
  - the four kept figures draw under their content ids;
  - the four cards with pictures get them, and no other card does;
  - every foe of the pack draws idle first, attack and hit, each as a final on disk or a stand-in;
  - stand-ins have no `<rect>`, use curves, and differ from one another;
  - every foe's defeat look is right;
  - each place's room is drawn the same way every time and is different from the other two places;
  - every colour in every drawing and glyph is one of the skin's inks;
  - the noise's rings and the seam's metal draw as described above;
  - the skin's contrast passes, with `contrast.test.ts` copied as it says to;
  - no ink is near-black, and none is red or orange except the sun's, with a planted check that catches one.
- `packages/shell/test/theme.test.ts`, the colour lint, passes 5 of 5.
- `tsc -p games/delve/client` reports no errors in my four files. The client's other errors come from neighbours'
  tests that import node modules.
- I built `art.tsx` alone with vite in my scratchpad. It emits all 34 finals as `<name>-<hash>.png`, which
  `loadsFinal` accepts.
- I looked at every drawing and glyph in headless Chromium, on both a paper ground and a dark ground. I also stood the
  rooms with the kept figures, using the art check's own `edges` and `colour`. The course and plates are left out.
  This is the 1440x520 stage:

| Room | Edges | Figure band | Near-black | Red and orange | Leads |
|---|---|---|---|---|---|
| Fell, two wolves | 10.3% | 7.7% | 0.3% | 0.03% | violet 15.0%, blue 12.2% |
| Salt, eel | 6.3% | 7.3% | 0.2% | 0.03% | cyan 9.9% |
| Hall, the heat-hungry and Stowe | 7.5% | 8.1% | 1.0% | 0.2% | violet 12.3% |

## Asks to change `shape.tsx`

None. I added exports beside the contract (`FINAL_NAMES`, `HERO_ART`, `PLACE_MATERIAL`, `materialOfMetal`,
`FLOOR_PX`, and the skin's ink tables). Nothing in the contract changed.

## For the integrator

- I added the wolf's finals (packet unit, art check passed). Step 2.2 of the order is done. The test now fails
  whenever the art run keeps a final that `FINALS` does not name.
- The packet unit reports that `keep.py --check` reads the wolf's three finals as extra. That is not my path.
- The wolf's idle is about 2 wide to 1 tall. A wolf given a person's height stands about twice as wide as a person.
  The figure heights are `table.tsx`'s to set.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Each room is drawn in code per place | The kept `bg.<place>.ground` pictures | Those are fixed 1440x900 compositions with a lampstone already lit in the Fell's. A drawn room scales with the stage and shows no light the fight lacks. | `stage.backdrop` returns `{ picture: "bg/fell/ground" }` |
| The print as picked, one skin | A second skin one step further | The kept style is the pick. The step further moves figures and walls that `art.tsx` draws as constants, so it is not a skin alone. | Add `print-further` and redraw the walls at kit.py's `further` grounds |
| The shell's printed corner shows rarity, in azure and gem violet | The packet's seal (hollow, half, full with a star) as `skin.card.rarity` | The owner chose the corner (BRIEF 5.14). It reads by shape as well as ink. | Add `card: { rarity }` to the skin |
| `boss` health is rose and `villain` is gem violet | Every boss in gem | Packet section 6: "an enemy's madder rose, Stowe's gem violet". `table.tsx` already passes `villain` for Stowe. | Change `plate.health.boss` |
| The chisel draws `roots_edge` | No picture for the chisel | The picture is a chisel of roots-metal | Delete the line in `CARD_FINAL` |
| I added the wolf's finals myself | Leave them to the integrator | They are kept and pass the art check, `art.tsx` is my path, and the converse test needs them | None needed |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN5**: taken. Every fighter has idle, attack and hit; Wren and Stowe also have contact. Hits flash and each kind
  has its own defeat look, so figures react when hit and move when they attack.
- **LN7**: taken. Every name and drawing was checked against "Belongs to one game". There is no heart, anvil,
  top-and-two-sides cube, box-built creature or 16-pixel texture.
- **LN9**: taken. Terrain, icons and stand-ins are drawn in code, and creatures are drawn as silhouettes. Tests cover
  no near-black, red or orange only for the sun's inks, and no `<rect>` in a figure.
- **LN16**: taken. The world is in blocks and people are organic. Each place has its own hue (measured above). Rose is
  an accent.
- **LN22**: taken. The wolf's kept finals are named. Any foe without a final draws a stand-in in the packet's inks.
- **LN32 (3)**: taken. The guard glyph says "Guard".
- **LN34**: taken. Every glyph title is a plain word a person would say, with no ids.
- **Not mine**:
  - LN1 to LN4, LN6, LN8, LN10 to LN15, LN17 to LN21, LN23, LN24, LN26 to LN30 and LN35 are other stages' rows.
  - LN25 is the engine unit's, LN31 the packet unit's and fight's, and LN33 the words unit's.

## Open

- **The Fell may not lead in night blue.** In the mock, two lilac wolves give violet 15.0% against blue 12.2%. LN16 (2)
  wants the Fell led by night blue and the Hall by violet. If the composed `compose:fell` screen still leads with
  violet, the smallest fix is the step further's back wall: GROUND.fell.moon `back` at L* 40, C* 40, hue 290. The
  screens unit measures the real screen.
- **Room busyness with the course on it is not measured.** That is the screens unit's job.

## Left

- `pnpm gfx`, `gfx:input`, the screens tool and the stage's gate are the integrator's.
- `keep.py`'s table for the wolf's finals is outside my paths.
