# G1 r1 p0, pilot: the cast and the composed screens of last-train

The art of this game is Codex's (LN374, LN375). This stage painted nothing. It read what Codex delivered, handed on
what is still to paint, and composed the screens again from the slice's client. LN411 carried art.screens here from
T7; this stage took it.

## The gate

`pnpm yard check --stage G1 --game last-train --record`, in the graphics lane, after the changes below.

| Check | Class | Before | After |
|---|---|---|---|
| art.built | gate | pass | pass |
| art.consistency | gate | pass (130) | pass (130) |
| art.public-paths | gate | pass (225) | pass (225) |
| story.one-face-one-person | gate | pass (15) | pass (15) |
| art.hue-spread | band | pass | pass |
| art.likeness | advisory | pass | pass |
| art.screens | band | fail, 33 faults | fail, 7 faults |
| art.outline | band | fail, 24 figures | fail, 6 figures |
| art.vibrancy-and-busyness | band | fail: the cast's chroma 20.0, over 19.1 | the same |

Every gate passes. Three bands stay open.

## What was done

- **The packet where the catalog reads it.** `yard/games/last-train/style/packet-night-line.md`, copied from the style
  stage's and amended: the cab's iron round the window, the steel edge on every figure, how each fight's screen is
  chosen, and this stage's readings (section 9). The client's art test now reads this copy.
- **Plan and handoff.** `pnpm art:catalog --game last-train --plan`: 216 pictures, 137 with words in the tables.
  `pnpm art:handoff` lists 219 keys: 189 have a final, 30 have nothing (22 of them checked). Six keys are new since
  the handoff of 2026-12-16: `bust.ox`, `bust.stoker` and four act-seam scenes. The handoff was written to this
  seat's scratch. The run folder's `run/art-handoff.md` is still the one of 2026-12-16.
- **Finals.** `pnpm art:finals --game last-train` was first run into scratch. Its 50 finals made from raw pictures are
  byte for byte the ones on disk, and Codex's 139 are kept. In place, it changed only `manifest.json`: the case plates
  are now named by the content's cases, not by the scaffold.
- **The page round the window and the hand's band are the cab's slate iron** (`client/skin.tsx`: `ground` and `band`
  set to `INK.slateDeep`). In deep plum they covered 19% to 28% of a fight screen in strong violet, the same hue as
  Act 1's sky, and every fight screen of Acts 1 and 3 held 3.16 to 3.62 hues against the line of 3.83. The run bar,
  plates, chips and cards stay plum. The home and the chart already drew the cab in this iron.
- **Every figure on the stage is edged in pale steel** (`stage.keyline: INK.steel`). On the chosen fights, outline
  faults were 41 with no edge, 142 with a plum edge (it lands on the figure's own plum line) and 22 with steel.
- **Each fight's screen is a fight that shows the act's trouble** (`art/screens.ts` `FRAMES`). Each act's first frame
  opens on one foe and no coupled car. Low Country now shows the fight with a foe ahead, one aboard and one alongside
  (LN219). Steerworks shows the Rail Gang tearing up the line ahead. Over the Moon shows the burning ties ahead
  (LN221).
- **Tests** (`yard/games/last-train/client/test/art.test.tsx`): the screens tool composes each fight from `FRAMES`
  (fails without the fix); the ground and band hold no strong colour; the keyline is steel. Client unit tests: 256
  passed. The first `pnpm gfx --game last-train` failed only on this test's typecheck (TS4111). After the fix the
  loop is green: 101 frames, 0 failing; facts 26 of 26 plants shown.

## Measured

- **The cast, 130 figures.** Mean chroma 20.0, against the references' 6.0 to 19.1. The cars average 21.3. The
  hottest are car_runaway_boiler (42.8, 41.6), car_coal_shovel (32.9, 31.4) and car_bellows (31.9, 28.9), then the
  Company Town (26 to 28) and the rail gang, the rustler and the tie burner (24). The hounds and heelers read 9 to 10.
  Red plus orange is 1.3%; violet leads at 8.1%.
- **Screens after the change.** Each act's chosen fight holds 4.10 to 4.40 hues; the chart holds 4.1 to 4.9 and the
  home 4.3 to 5.0. Strong colour stays over the 17.7% floor on every screen.

## Open

1. **art.vibrancy: the cast's chroma, 20.0 over 19.1.** The paint is Codex's. The fix is to paint the hottest figures
   again with a cooler glow. The art tables can ask a place or a panel to be painted again, but not a figure, so
   nothing hands this on (ask `G1-cast-repaint`).
2. **art.screens: the intro's second scene, 2.09 to 2.23 hues against 2.40, at every width.** `panel.devil_desk` is
   not painted, so the intro draws its stand-in from code: a flat desk on a flat ground. Every new run shows it. It
   is on the handoff's list to paint.
3. **art.screens: busyness at 1280 by 720.** Low Country reads 12.6% and Over the Moon 11.8%, against 11.4%. At 16:9
   the hand's band starts on row 823 of 1080, inside the figure band (to row 880). At 1280 wide the measure scales
   the screen up 1.5 times, so the cards' edges count about 6.7 points against 3.0 at 1920.
4. **art.outline: 6 figures.** Five are the empty flatcars on Over the Moon's canyon rim (median 17 to 21, against
   21.5): pale planks on pale rock. The sixth is the hound alongside at 1024 by 768 (14.6% of its edge under 10).
   The empty car picture is the style stage's.
5. **30 keys have no picture.** 22 of them are checked: the 14 fights' own places, the four boss contact poses, the
   two dead cars, and the busts of Buck and Clinker. Not checked: `char.trader.idle` (the Cash Cow), the panels
   `a1_close`, `a2_close` and `devil_desk`, and four scenes. Each is in the handoff for Codex.
6. **The handoff lists four act-seam scenes twice.** The client draws `scene/a2-open` with `panel.home_cab` and
   `scene/a3-open` with `panel.act3_open`, both painted. The handoff does not know this (ask `G1-handoff-scene-alias`).
7. **Seen on the screens and left to the fight's fixer.** On the Devil's fight, his plate is drawn over his horse's
   legs. In Low Country, the hound's intent sits over its hindquarters. A foe aboard stands on a car under a dark
   translucent box.

## Asks filed

- `G1-cast-repaint` (harness): let the art tables ask for a figure to be painted again, and have the handoff carry it.
- `G1-handoff-scene-alias` (harness): have the handoff read the game's mapping from a content panel key to its art key.
- `G1-google-route` (harness): the owner said "well I have a Google Ultra AI plan". The art tools have one image route,
  `codex_image.py` (the ChatGPT plan). If he means his Google plan for painting, the tools need a route through it.
  No new pipeline was built here (P13).

## Decisions

- The page ground and the hand's band went from plum to slate iron, not plum darkened under L* 20 (the skin forbids
  near black). To undo: set `ground` and `band` back to `INK.plumDeep` in `client/skin.tsx`.
- Figures are edged in steel. The packet had said the stage draws no edge. To undo: `keyline: null`.
- The fight screens come from three named frames, not each act's first frame. To undo: empty `FRAMES` in
  `art/screens.ts`.
- The handoff went to scratch, not to `run/art-handoff.*`, since this seat writes only its report and notes under
  `run/`. To change: run `pnpm art:handoff --game last-train` in the trunk.

## What was done, what is open

Done: the packet copy, the plan, the handoff, the finals, the screens composed again from the client, the client's
skin and screens tool changed for art.screens and art.outline, tests, and three asks. Open: the cast's chroma (the
painter's), the intro's second picture and the other 29 unpainted keys (the painter's), busyness at 1280 by 720,
and six figures' outlines.
