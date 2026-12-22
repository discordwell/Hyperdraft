# T7 r1 p0, unit-5-look: the look unit

The unit "look" of the architect's plan (`run/results/T7/r1/p0/architect.md`). Its paths: `client/art.tsx`,
`client/skin.tsx`, `client/glyphs.tsx`, `client/flat.tsx` and `client/test/look.test.tsx` (all under
`yard/games/pelagic/client/`), `yard/games/pelagic/skin/**`, `yard/games/pelagic/style/**`,
`yard/games/pelagic/art/skin.test.ts`, `art/packet.test.ts`, `art/pen.ts`, `art/vitest.config.ts` and
`docs/yard/pelagic/style/packet-lime-mat.md`. Notes: `run/notes/T7-r1p0-unit-5-look.md`.

Codex built the look in code (LN2035, LN2036, LN2055: `codex exec`, gpt-6.3-astra, reasoning effort xhigh, in the
workspace-write sandbox) over three rounds, on the real layout (`table.tsx` `layoutOf`) and the real content. I wrote
each round's brief, opened every render, and ran the tests and checks after each round. No picture file and no binary
was made. Every render went to the seat's scratch, never to `art-runs/`.

## Done

### The client's look files

- **`client/art.tsx`**
  - `art.picture` is null for every key. `art.standIn` answers every key with a drawing made in code.
  - `art.figure` is null. `figureOf` comes from `skin/roster.ts`.
  - `stage.renderer` is the skin's `Theatre`.
  - `stage.poses` is idle, attack and hit. A hit flashes and a defeat fades.
  - `stage.backdrop(key)` gives the flat place as `{ drawn }`, so the 2D stage and the screen checks read Pelagic's own
    place. `stage.pool` is "glow".
- **`client/flat.tsx`**
  - It draws every key the client asks for as an SVG string, and the drawings run in Node:
    - each `card/<id>` and `relic/<id>` of the content;
    - `panel/intro_1` to `panel/intro_3`;
    - `map/act1` to `map/act3`;
    - every `bg.<depth>.<place>`;
    - every figure key.
  - Any other key gets a calm tile of the Blue.
  - A figure is the 3D model run through a flat rig (`skin/profile.ts`): the same parts, projected side-on (LN2049).
- **`client/skin.tsx`**
  - The lime mat as the shell's skin, with system fonts only. Text reads at 4.5 or more on every fill (tested).
  - The card slots read each face's head (T4-card-head, LN2052, LN2086a):
    - `cost`: the generic pearl bead with its number, then one colour mark for each pip, with an `aria-label` in words;
    - `rarity`: one to three pearls, drawn with a mark of their own;
    - `band`: power by the strike mark and toughness by its own mark, a source's colours, a trick's band empty;
    - `frame`: "game".
  - Plate colours are Maren's rose, and for the hunt and the boss colours that are no mana's.
- **`client/glyphs.tsx`**
  - A glyph for every `GLYPHS` name, and for the shell's `unread` (the same mark as `hidden`), `left` and `waits`.
  - Each title is its term's name from `wiki/terms.ts`, capitalised, or a plain word where no term exists (LN2087).

### The marks, once (LN2088, LN2054)

`skin/marks.ts` holds every mark once. The glyphs, the card slots, the flat drawings and the style's own sheets all
draw from it.

- Drift is redrawn as round specks of marine snow on slanting trails, with no diamond and no disc.
- Glow is a light in a ring and Heat a vent with ripples. Each colour mark keeps its own colour on a small ink ground.
- Generic mana is a pale pearl bead with its number beside it, never a numeral in a grey circle.
- Four marks that read as other things' signs were redrawn in round 2: eat (a round chomping mouth), call (the wifi
  sign), grown (signal bars) and gang (the copy icon).

### The stage in three dimensions (LN2056b, LN2048, LN2064a)

- The places are forms in depth, not a painting held flat (`skin/seabed.ts`, `relief.ts`, `places.ts`, `sculpt.ts`):
  - the lit ground in perspective, where the layout's two rows stand;
  - the Blue's ledges, kelp and columns;
  - the Sparks' canyon walls and hanging chain of light;
  - the Bottom's chimneys, the ridge or the ribs, and the whale.
- The view drifts slowly and is at rest at time 0.
- `makeCast` (`skin/cast.ts`) builds every key `figureOf` returns and never throws: an unknown key draws a stand-in
  and warns once.
- `fitRow` in `theatre.ts` fits a long animal to its row. Each boss is posed to fill its height (Broadbill's bill
  raised, Carmine's arms curled), and covers more of the stage than Maren at both sizes.
- No handler of the look's takes a right click or a hold on the canvas.

### The cast

- **Act 1's missing animals** are built (`skin/rivals.ts`, `hunters.ts`, `schools.ts`, `benthos.ts`, `shoal.ts`,
  `blue.ts`, `fish.ts`): the Jelly, the Thread, the Long One (a siphonophore), the Lancetfish, the Blue Shark and the
  Rockfish.
- **Foes:** each boss's figure is its own; no other foe draws `broadbill`, `glim` or `carmine` (tested). New models
  are Carmine's Biggest (a bigger, scarred pack squid with no red), The Long Arms (a bigfin squid), the Fangtooth and
  Long Legs (a sea spider).
- **Followers:** every kind has its own figure (tested), with a family model and parameters taken from the real
  animal. Examples: the hatchetfish's keel, the barreleye's clear dome and the grenadier's rat tail. A kit is its group
  from the story.
- **Foes still drawn as a near animal:** Dragonfish and Stoplight Loosejaw as the gulper; Daggertooth as the
  Lancetfish; Little Light and Bristlemouth as the lanternfish (the foe-facing `foe_lanternfish`).

### Pictures

- **Cards:** all 72 card pictures are distinct (tested).
  - A follower shows its own animal in its first colour's depth.
  - A trick shows an animal doing it.
  - A source named for a place shows that place, with its marks in a corner.
- **Keepsakes:** 22 pictures, each a thing of its own.
- **Intro:** the three pictures follow `client/intro.ts`:
  1. the dead whale, limp, sinking past the shelf, with the gang on the ledge;
  2. Old Hollis close, with the whale far below and shapes rising to it;
  3. Carmine and his pack all round the gang.
- **Slopes:** each act's slope is its own depth. Act 3 shows the ridge, never the ribs, since the run page is seen
  before the story's turn (tested).
- **Style screens:** the style's stand-in cards are the pool's real cards at both tiers. "Falling snow" is gone
  (T4-snow-word, LN2053, LN2086d). `skin/render.ts` still works with `--out`.

### A defect found and fixed: the drawings slowed the page sweep

After round 2, the client's `test/sweep-sample.test.tsx` timed out at 300 s.

- **Cause:** every picture goes into each page's markup as a URL-encoded drawing (`packages/shell/src/art/seed.ts`
  `svgUrl`). The sweep then scans that markup card by card. The drawings were large: a card picture 19.8 KB, a figure
  17.1 KB, a backdrop 91 KB.
- **First probe**, the unit sweep over 510 pages: 26.1 s with the look's drawings, 10.7 s with one-rect drawings.
- **Fix:** whole-unit contours, simplified outlines, and shapes defined once and placed with `<use>`. The same three
  drawings are now 7.3 KB, 5.0 KB and 16.5 KB.
- **Second probe**, alternating, warm: look 4.8 s and 4.7 s, one-rect 5.4 s. The drawings no longer cost the sweep.
- **Codex's runs:** the sweep test alone passed in 268 s and the default client suite in 198 s.
- **Regression tests,** in `client/test/look.test.tsx`:
  - "draws the whole collection and introduction": no fractional contour coordinate and no repeated contour, through
    `check`;
  - "places the same member of a school more than once from a single definition".
- These two tests and three more of this round failed on round 2's drawings, run by Codex.

## Measures

- **Art check** (`pnpm yard art check` on 24 fight renders):
  - all 24 fights and 120 figure outlines pass;
  - lime leads every fight;
  - hue spread 4.06 to 4.78, near-black 0.07 to 0.26%, red plus orange 0.01 to 0.77%;
  - figure-band busyness 4.01 to 6.48%.
- **Distance from the yard's other looks:** 0.57 to 0.73 on the 24 fight renders, after round 1. Each is nearest to
  Last Train (LN2018, LN2034, LN2056a).
- **Frame time** (LN2048). The machine was shared with another lane's job, so Codex alternated T6's world with the
  client's, five pairs at each size:

  | Buffer | T6's world, median | Client, median | Pairs where the client was faster |
  |---|---|---|---|
  | 1024 × 518 | 34.28 ms | 30.98 ms | 5 of 5 |
  | 2048 × 863 | 84.08 ms | 65.44 ms | 5 of 5 |

  The client's medians are inside T6's readings (24 to 47 ms and 48 to 66 ms). Every run is in the packet.

## Tests and checks

- `node_modules/.bin/vitest run --config games/pelagic/art/vitest.config.ts`: 13 of 13.
- `client/test/look.test.tsx`: 12 of 12, run with a scratch copy of the client's config that aliases `three`.
- `tsc --noEmit` on `games/pelagic/skin`, `games/pelagic/art`, `games/pelagic/client` and
  `games/pelagic/client/test`: clean.
- The shell's colour lint (`packages/shell/test/theme.test.ts`): 6 of 6.
- The whole client folder with `three` aliased: 198 of 200. Neither failure is the look's:
  - `facts.test.tsx` "is drawn: every card placed off the hand and the piles is drawn in its zone";
  - `tips.test.tsx` "anchors a tooltip with words" (END TURN on `fight-scry`).

  The frames unit reports both.

## For the integrator

1. **`client/vitest.config.ts` must alias `three`,** as `yard/games/delve/client/vitest.config.ts` does:
   `find: /^(react|react-dom|three)(\/.*)?$/`. `art.tsx` imports the Theatre, and `flat.tsx` runs the models, so both
   import `three`. Under today's config, 21 of the 25 client test files fail to load with "Cannot find package
   'three'". The frames unit names the same line.
2. Every picture the art table gives is a drawing (`data-art-status` "drawn"), since `art.picture` is null for every
   key.
3. `shape.tsx` needs no change from this unit.
4. On this machine, while another lane's job ran, the sweep test alone took 255 to 268 s of its 300 s. Codex's profile
   shows the time in React and the game's logic, not in the drawings.
5. `art/vitest.config.ts` gained one line: `cacheDir` from `VITEST_CACHE_DIR` when it is set, so a sandboxed run can
   write its cache elsewhere.

## Decisions

- **The art table returns no picture: only drawings.** The 2D stage, the screen checks and the Node tests then read
  the same drawings. The 3D is the stage and the title. The alternative was 3D renders turned into picture URLs. That
  needs WebGL, has no route under `?nowebgl` or in Node, and would make the screens depend on GL.
- **Facing has its own keys.** The shell's 2D stage draws a figure unmirrored, so an animal that fights on both sides
  has `ally_` and `foe_` keys.
- **Generic mana is a pearl bead with its number.** The alternative was a numeral alone. A numeral in a circle is
  Magic's own.
- **The Theatre is wired in.** The other units have finished, and the client cannot draw its stage without it. The
  test config's alias is the integrator's line.

## Open

- **The `three` alias in `client/vitest.config.ts`.** It is the integrator's file. Until the alias is there, the
  client's test files that import the look fail to load.
- **Five foes still drawn as a near animal:** Dragonfish, Stoplight Loosejaw, Daggertooth, Little Light and
  Bristlemouth.

## Left

Nothing else in this unit's paths. LN2050 (Maren, Agnes and Glim in one hue family) and the rest of LN2051's missing
animals were placed at G1. This unit built the sea spider, the bigfin squid, the fangtooth and the sea pigs toward
LN2051.
