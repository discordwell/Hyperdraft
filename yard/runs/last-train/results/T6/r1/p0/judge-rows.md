# T6 r1 p0, judge-rows: the three style drafts against the owner's rows and the stage's checks

Seat `judge-rows` of stage T6 (style), `last-train`, round 1. Lens: the owner's rows the brief names (`L13-style`,
`L57`, `L58`, `L61`, `P13`, `P17`, `B5.27-run-page`, `B5.25-kind`, `B5.26-send-up`, `LN209`, `LN210`, `LN221`,
`LN222`) and the stage's checks (`art.hue-spread`, `art.public-paths`, `art.vibrancy-and-busyness`). Nothing else
decided a place.

All 34 composed pictures were opened at both sizes: draft-1's five screens and two scenes, draft-2's five screens,
draft-codex's five screens. Document lines below are from `docs/yard/last-train/style/<draft>.md` in the graphics lane.

## The ranking

1. **draft-1, *Night Line*.** The only draft that holds every row of the lens on its composed screens.
2. **draft-2, *Under the Green Moon*.** The best single pictures of the round, on the weakest fight screens of the
   two painted-and-vivid drafts; one hue carries the light and the train.
3. **draft-codex, *Malachite Grade*.** Not vibrant, and its controls are plain boxes. It holds three ideas worth
   taking.

No draft has orange on black: every screen reads 0.4% red plus orange or less and near-black under 7%, except
draft-codex's home (near-black 17% to 18%).

## Row by row

| Row | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| `L57` vibrant, not busy | Vivid at a glance: violet and rose sky, lemon, azure and jade cars. The Steerworks backdrop is the busiest plate of the round | Lime moon is vivid; the rest of each fight is dull sage, grey and empty sky | Muted sage and mauve throughout; reads grey beside the other two |
| `L58` light and clothes | Held, and on purpose: two light blocks, violet for places and a clear light for figures (lines 13 to 16) | At risk: lime is the moon, the rim on every figure, the cars' trim, the Act 1 ground and the frame; the cast leads lime "in every act" by its own words (lines 59 to 60) | Light is a green bounce, figures warm brown and dark iron: held, but the cast is led by orange (its line 322) |
| `L61` controls in character | Held: boiler gauge with the count, whistle on a disc with "End turn" (lines 227 to 228) | Gauge held; End turn is a flat plate with a small lever and reads as a plain button (lines 153 to 154) | Not held: Energy, Heat and End turn are pale rectangles with a small glyph (line 52) |
| `B5.27` run page | Held: soot way taken, lit ways open, washed ways shut with red discs, the engine where she is, a key (lines 256 to 273) | Held: the same parts, and the boss named in print at the line's end (lines 171 to 184) | Held: the line climbs up the sheet to the painted Devil, "You are here" (line 68) |
| `LN221` the look, the whole train side-on | Held: the train fills the line edge to edge, rods on the engine, sparks, riders in the smoke. The burning trestle asked for in `compose/jobs.py` line 213 does not read on the Act 3 fight | Held in the pictures, weak on the screens: the engine is about 0.15 of the screen's height (lines 310 to 312) under half a screen of empty sky | Held in outline; the engine is small and dark, the places are flat fog |
| `LN222` an installed card seen on the train | Best of the round: each car its own outline and its own paint by role (lines 193 to 198) | By outline only; the cars are one sage and grey | By outline only; at 1024 wide the cars are near alike |
| `LN210` the hero is a cow | Daisy's head at the cab window; whole in the home and both scenes; the intro carries the owner's first clause | Daisy's head at the window, about 20 px at 1024 wide (its report, line 62); whole in the home | Daisy whole in an open cab on every fight, the clearest "you are a cow"; painted as a real animal with no character; absent from the home |
| `B5.25`, `B5.26` nothing of one work's | A table of what each near work owns and how the draft keeps off it (lines 370 to 389); nothing seen on the screens | The same (lines 84 to 107); nothing seen | A list (lines 254 to 271); its Clinker (large pointed ears, green-lit face) sits near a well-known film creature and should not be kept |
| `P13` the yard's own art tools | `codex_image.py` only | `codex_image.py` only | `codex_image.py` only (line 28) |
| `LN209` this session builds it | yes | yes | yes |

## The measures

`pnpm yard art check` in the lane, on each draft's pictures (outputs in this seat's scratch):

| | draft-1 `final` | draft-2 `final` | draft-codex `pictures` |
|---|---|---|---|
| Verdict | undecided, no part failed | undecided, no part failed | fail: the check cannot place any of its 32 names, so no part read them |
| Hue spread | pass, red plus orange 0.6% | pass, red plus orange 0.2% | read nothing here; 4.6% by the draft's own alias catalog (line 80) |
| Cast's lead hue | green, 2.5%; four bands over 1% | lime, 5.1% | orange, 4.6% (its line 81) |
| Near-black of the cast | 13.0% | 7.4% | 22.7% (its line 82) |
| Chroma | 13.9, inside the references' band | 13.9, inside | 8.3, inside, near its low end |
| Strong colour | 9.2% | 13.4% | 5.9% |
| Consistency | 22 figures, 0 faults | 21 figures, 0 faults | read nothing |

The art check prints no reading for a screen until a line is recorded, so every screen was read with the check's own
`tools/art/check/screen.py` (`screens-measure.jsonl` and `screens-table.txt` in scratch). The three fights, both sizes:

| | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Chroma | 24.9 to 33.3 | 15.7 to 20.5 | 12.3 to 14.3 |
| Saturated pixels | 46% to 62% | 28% to 42% | 10% to 25% |
| Lead hue, Acts 1, 2, 3 | violet, violet, violet | violet, azure, lime | green, green, green |
| Hues held | 2.6 to 3.6 | 1.8 to 2.9 | 2.2 to 3.7 |
| Figure-band edges | 14.9% to 21.3% | 16.1% to 19.9% | 12.8% to 21.9% |
| Weakest figure's outline (median) | 18.8 | 24.0 | 24.4 |

Busyness does not separate the drafts: all three sit in the same band of edges, and none has a line to be held to.
Vibrancy does: draft-1's fights carry about twice draft-codex's chroma. The measures agree with the eye.

The gate at this head (`pnpm yard check --stage T6 --game last-train`): `art.public-paths` pass, 152 examined;
`art.hue-spread` and `art.vibrancy-and-busyness` fail with "examined 0" until the synthesis names the art run in
`game.json`.

## Cost

The three count the whole game alike: about 430 pictures and three hours of the tool (draft-1, lines 413 to 420),
about 390 asks and two hours (draft-2, lines 280 to 287), 356 before redos (draft-codex, line 222). Draft-2's places
cost no picture, and they look it. Cost moves no place.

## draft-1: take and drop

Take:

- The light split, violet for places and a clear light for figures (lines 13 to 16, and "Decided here", line 458).
  It is the round's answer to `L58` and it measured: the cast's lead band is 2.5%.
- Each card's car painted by role, lemon for Heat, azure for strikes, jade for cards and energy, with the same stripe
  under the card's picture in the hand (lines 193 to 198). It is why the train reads at 1024 wide.
- The train along the line from edge to edge, foes alongside on the near ground at a nearer scale, a foe aboard on a
  roof (lines 250 to 254).
- The chip over each car and the ring on the next to fire (lines 200 to 203); the lemon brackets on the carriage an
  intent names (line 225).
- The gauge and the whistle (lines 227 to 228).
- The painted cab as the home, with the owner's line (line 246), and both scenes.
- The chart (lines 256 to 273).

Drop or mend:

- **One violet over all three acts.** Every fight is violet-led, and the card pictures are violet too. The draft
  says so itself (lines 469 to 472). Give each act its own lead colour as draft-2 does, and keep the split light.
- **The near ground.** The lower half of each fight is one flat band with the foes standing in nothing. It needs the
  act's own ground, plainly painted.
- **The hand.** The bottom edge cuts every card at both sizes; a card's words cannot be read.
- **The chart's names.** "Cud Junction", "Lowing Bend" and "Tally Point" are overprinted by the line. The pale rose
  paper is flat beside the fights; draft-2's bone sheet with a named boss reads better.
- **The burning trestle** (`compose/jobs.py` line 213) is not seen on the Act 3 fight. The owner named it.
- **The relics** keep the first round's violet light (lines 484 to 485): repaint them.
- **The skulls** in the Devil's panel (lines 482 to 483) are for the story's reader, as the draft says.

## draft-2: take and drop

Take:

- **Each act its own colour, and the moon that climbs past the line** (lines 27 to 29, 57 to 60): high in Act 1, on
  the horizon in Act 2, under the trestles in Act 3. The escape can be read off the sky.
- **The Act 3 opening panel** (`final/panel.act3_open.png`): the trestle burning in cold fire, the moon below, the
  Devil riding beside the cab. It is the owner's `LN221` sentence in one picture, and the most Gothic of the round.
- **The engine's design**: raspberry driving wheels, pale steel rods, a Gothic cab window (lines 30 to 31), and the
  engine painted in layers so the rods pump (line 204).
- **The number under each car** for the firing order and **a free carriage as a bare flatcar** (lines 32 to 34,
  165 to 166). Put them with draft-1's chips.
- **The Devil riding beside the train as a foe**, as tall as the engine, on the Act 3 fight (line 216).
- **The waybill card with a coupling mark** that says a card can go in a carriage (lines 155 to 157), and the whole
  hand on screen and readable.
- **The intents drawn as the game's own troubles**: a boot on a rung, a broken rail, a hook (lines 162 to 164).
- **A beaten foe is left behind as the train runs on** (line 203).

Drop:

- **The lime rim on every figure and the lime trim on the cars** (lines 21 to 23, 59 to 60). With the lime ground and
  frame it puts the light's hue on the train. Keep lime for the moon, the firebox and what they light.
- **The train fitted to 70% of the width** (lines 310 to 312). The hero of the screen is too small, and the top half
  of every fight is empty.
- **Places drawn in code** (lines 190 to 191, 313): the Steerworks is a row of saw-teeth and the cab is flat. Paint
  them.
- **End turn as a plate** (lines 153 to 154): use draft-1's whistle.
- **The lower half of the chart** is empty paper.

## draft-codex: take and drop

Take:

- **A word on the intent for what it aims at** ("Rear car", "Track", "Engine"; line 66) and a boarded foe's plate set
  under its carriage.
- **The chart that climbs** up the sheet to the painted boss, with "You are here" (line 68). The run reads as a way
  out and up.
- **Daisy whole in an open cab** (line 228), as a test against the cab window: at 1024 wide a whole cow reads where a
  head does not.
- **The study of the Hangman Express and the Company Town** (`pictures/boss-studies.png`, line 236): the only
  picture of the two rail bosses in the round.

Drop:

- **The paint and the palette** (lines 2 and 6): opaque, real and muted. The fights hold half the chroma of draft-1's
  and the cast is led by orange (line 322).
- **The controls** (line 52): plain boxes.
- **Its Clinker**: too near a known film creature.
- **The home**: no hero, no button, no line, a chart too small to read.
- **The file names**: the art check reads none of them (line 76 works round it with a catalog of aliases); a kept
  picture would need the yard's names.

## What the synthesis should carry, by this lens

Draft-1 as the base: its light split, its painted places, its cars by role, its layout, its gauge and whistle. Onto
it: draft-2's colour for each act and its climbing moon, its Act 3 panel as the model for that act, its engine's
wheels and window, its numbers and flatcar, its readable hand; draft-codex's target words and its climbing chart.
Mend draft-1's near ground, cut hand and overprinted names.

## Ask filed

- `T6-screen-readings` (to harness): the art check prints no reading for a composed screen before a line is
  recorded, though the judges are told to rank by the measures it prints.

## Late notes

Read at the start, at each append to my notes and before this report: LN209 to LN225 and LN275 to LN278, 21 rows.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | Checked each draft made its pictures and screens inside this run with the yard's own tool |
| LN210 | taken | Judged how each draft shows the hero as a cow (row by row, above) |
| LN211 | not mine | Names and lines are the story's and T7's; no draft was ranked on puns |
| LN212 | not mine | Balance is T3's |
| LN213 | not mine | A loose example for the story; noted only where a draft drew it |
| LN214 | not mine | T3's rule; noted where a draft shows a free carriage or a card's two uses |
| LN215 | not mine | T3's rule; noted where a draft marks the firing order |
| LN216 | not mine | T3's example cards |
| LN217 | not mine | T3's example cards |
| LN218 | not mine | T3's draw rule |
| LN219 | not mine | T3's; noted where a draft's intents name a carriage |
| LN220 | not mine | Placed at T2; noted which draft drew which boss |
| LN221 | taken | A row of the lens: judged on every draft's fights and panels |
| LN222 | taken | A row of the lens: judged on every draft's cars at both sizes |
| LN223 | not mine | T3's and A6's |
| LN224 | not mine | T3's |
| LN225 | not mine | A verdict on the pitch |
| LN275 | not mine | Story mends for T7 |
| LN276 | not mine | Words for T7; draft-1's and draft-2's keys say "Boss", which that row hands on |
| LN277 | not mine | Facts for T3 |
| LN278 | not mine | Act 3's pun names for A4 |

## Done

- Opened all 34 composed pictures at both sizes, ran the art check on each draft's pictures and screens, read every
  screen with the check's screen tool, ran the gate, and ranked the three drafts by the owner's rows and the checks,
  with what to take and what to drop from each.

## Open

- No screen of any draft can be held to a busyness, outline or vibrancy line: the game records none until a style is
  picked and the owner accepts a screen.
- The gate's two bands read nothing until the synthesis names the art run in `game.json`.
