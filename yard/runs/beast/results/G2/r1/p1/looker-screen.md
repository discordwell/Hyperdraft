# G2 r1 p1: looker-screen

Stage G2 (screens on fixtures) of `beast`, round 1, part 1. Lens: the screen at every size of the grid, every control
and every state shown. Build looked at: the lane's `dist/beast` (build.json `a6612770-dirty`: the lane at `a66127700`
plus the p0 fixer's uncommitted work; no client file is newer than the build). I copied it to the seat's scratch
(`stage scratch G2 --round r1 --part p1 --seat looker-screen`) and served it from there. I wrote nothing in the lane and
changed no code. Notes: `run/notes/G2-r1p1-looker-screen.md`.

**In one line.** No page errors, scrolls, blanks or dead controls at any size, and every gesture works by mouse. The bar
loses Settings off the window's edge at 1024 by 768 once a run holds 7 trophies. On Ruth's page and in the deck drawer,
cards are drawn with an empty words box. Nan's opening reads out of order. The plan's paths knot between rows 7 and 9.

## What I ran

All under the browser slot, in the seat's scratch.

- **Sweep** (`tools/sweep.ts`): all 160 scripted frames at the five grid sizes. I also ran 42 frames (every page kind,
  every drawer, the endings) at eight sizes off the grid: 1366x768, 1280x800, 1280x1024, 1600x900, 3440x1440,
  2560x1080, 900x600 and 1024x1366. Each frame got a picture and a census of its controls: shown in the window,
  clipped, click points that reach the control, tooltip. The census also read cut words and the page's scroll.
- **Mouse pass** (`tools/use.ts`) at 1024 by 768 on 18 frames: every tooltip anchor hovered (473), and every control
  clicked on a fresh load. A change was read from the page's own state and its DOM.
- **Live runs by mouse** (`tools/live.ts`): from the title, on the real clock, each step made by the gesture the game
  declares (real drags and clicks). I ran two at 1024 by 768 and one at 2560 by 1440. Each fight resized the window
  round the grid (2560, 1024, 1280x720, 1920 and back), with a picture at 30 ms and at 730 ms.
- **States no frame holds** (`tools/states.ts`, `tools/states2.ts`): saves of `run-act3`, `reward`, `shop-act2`,
  `fight`, `gate` and `deck-run` with 6 to 15 trophies, at 1024x768, 1280x720 and 1440x900.
- An offline read of the lane's facts cache (build `714269dd6054`, 160 frames by 5 sizes).

What holds: no page error and no console error in any frame or live step. No page scrolls at any size. Outside the
fanned hand, no control is cut or covered while nothing is drawn over the page. Every hovered tooltip opened and stood
inside the window. Every click that should act did. The controls that changed nothing were options already chosen
or buys that were disabled. Every drag and click of the three live runs took. After a resize the page was drawn at
once, with the box gliding to its place: no blank and no jump.

## Findings for the fixer

Worst first. Paths are from the lane's root. Pictures are in the seat's scratch.

1. **The bar pushes Settings off the window once a run holds 7 trophies at 1024 by 768 (worst 3, L140).** The run
   bar's trophies are one row that never wraps (`yard/games/beast/client/views.tsx` `Trophies`, and `Bar` beside it).
   The shell's `RunBar` has no rule for running out of room. Each trophy is 28 px. With 6 trophies the bar fits at
   1024. With 7, Settings is cut 13 to 20 px past the window's edge on the run page and the reward page. With 10, Map
   and Settings are both gone. With 15, the deck, cells and hard-rooms counts go too. The fight bar holds 10 and loses
   Map and Settings at 15. At 1280x720, 15 trophies cut Settings at the box's edge. A run that takes hard rooms,
   Stores and the three bosses' trophies passes 7 trophies in Act 2 or 3, and ask `A3-run-trophies` adds more.
   *See it:* load the `run-act3` or `reward` frame's save with `run.relics` set to 7 trophy ids, at 1024 by 768.
   Pictures: `shots/states/run-act3-relics10@1024x768.jpg`, `shots/states/reward-relics10@1024x768.jpg` and the crop
   `shots/states/sheet-bar.jpg`. Readings: `logs/states.jsonl` and `logs/states2.jsonl`.
2. **Bare faces read as cards whose words failed to draw (worst 2).** Ruth's page draws each card as its name, its
   glyph and a blank white words box at 1280x720 and 1024x768 (`study`, `study-held`: 23 cards). The cause is
   `views.tsx` `StudyCard`, which goes bare under `STUDY_WORDS_LEAST` 96. At 1366x768 and up, the same page has
   words. The deck drawer (`views.tsx` `Deck`, `SmallFace`) and the shop's deck row draw every card this way at
   every size. On Ruth's page the choice is what a card becomes, and a player can read that only by hovering each of
   23 cards. In the deck drawer, the "Made better" toggle changes only a "+" on the names.
   *See it:* `shots/1280x720/study-held.jpg`, `shots/1024x768/study-held.jpg`, `shots/1280x720/deck-raised.jpg`. The
   same frame at 1440 (`shots/1440x900/study-held.jpg`) has words.
3. **Nan's opening reads out of order (worst 2, screens.json "Neow (run start)").** The opening page is three plain
   tiles on the green panel, "NAN HAS KEPT THESE FOR SIXTY YEARS. TAKE ONE:", with no picture of Nan, the bars or
   Cell One. The home scene that introduces her ("This is Nan.") plays after the choice is taken. It ends on Nan's
   "I've kept these for sixty years. Take one." when one is already taken. The page can stand on the home scene's
   picture, by LN200's nearest picture. Whether her line moves is the scene's, so the content's.
   *See it:* live run c at 1024, steps 17 to 21 (`shots/live-c-1024x768/017-page-reward.jpg` to
   `022-page-run.jpg`), and the frames `opening` and `scene-a1-home-3`.
4. **The plan's paths knot between rows 7 and 9 (worst 2, LN22, LN23).** The ways out of one room run beside the
   ways out of its neighbours as a cable of up to six parallel lines across the sheet. They peel off at their
   rooms, so which room leads where takes tracing line by line. A route cannot be read at a glance. This holds at
   every size, on `run-1a`, `rest`, `deck-run` and `run-act3`, and in the map drawer at 1024 and 1280x720. The
   routing is in `yard/games/beast/client/grid.tsx`. `screen.map-shows-ahead` passes, since it reads the data
   attributes and not the drawing.
   *See it:* `shots/crop-map-bundle-1440.jpg` (rows 7 to 9 of `run-1a` at 1440, zoomed).
5. **The boss's page by the stair names the boss in print too small to read (worst 1).** "THE COUNTING MAN" is
   about 5 px tall at 1024 and 1280x720, inside the plan's drawing, where no text check reads it. The stop's tooltip
   says "Boss" and not who.
   *See it:* `shots/crop-bosspage-1024.jpg`.
6. **The dare's chip stands on the Beast's feet, over the figure (worst 1, L74).** The chip "dice 2 · 7 · prize 10"
   is not drawn on his plate. The plate under it is a tall white box, half empty, in every fight at every size.
   *See it:* `shots/crop-dare-gate.jpg` (top), the frame `dare` at 1024.
7. **A caption at rest ends on a comma (worst 1).** The gate's way in, "with the town's lights behind him,", is the
   fixer's whole-clause split (`dress.tsx` `clauseBeats`). Read at rest, it looks like cut text.
   *See it:* the frame `gate` at any size.
8. **The shop's deck row leaves one card alone on its second row at 1280x800 (worst 1).** Lean In Hard is centred
   under twelve cards. *See it:* `shots/1280x800/shop.jpg`.

## The carried rows

- **LN399** (`screen.glyphs`, Starstruck): at every size, the chip is drawn under e3 in `marks`, with no count. The
  game's words state Starstruck as on or off, so the row stands on harness ask `T7-onoff-starstruck`. Nothing new
  through this lens.
- **LN400** (`screen.hand-veiled`): A Hundred Days, picked to aim on a play turn (`pick-hundred`), is drawn whole
  and lifted at 1024 and 1280x720. Mended.
- **LN401** (`screen.installed-card-seen`): at rest, cards played this turn are drawn in the played column
  (`pick-hundred`, the live runs). The faults are on moment frames, which wait on `T7-moment-installed`.
- **LN402** (`screen.words-at-rest-fight`): "A Prize Nobody Asked For" is still dealt. A live run took it and
  played it. It draws on two lines. The check passes, and the five-word name waits on `T7-name-five` (gameplay).

## Asks

Filed `G2-drawer-narrow` (harness, `yard/packages/shell/src/ui/Drawer.tsx`). The drawer is `min(384px, 34vw)`, and vw
is the window's width, inside a box that is scaled. Below the grid, at 900 by 600, the deck drawer is narrower than
its cards, and its third column is cut ("HELLO, EVERYBODY!", "REACTION SHOT"). The size grid's note says the client
"scales and says so" below the grid, and nothing on the page says so. Worst 1: the size is off the grid. No ask to
graphics is open from me.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The bar's overflow at 7 trophies is a defect of play, not of a fixture | Calling it unreachable, since no frame holds 7 | Trophies come from the opening, hard rooms, Stores, the shop and three bosses, and ask `A3-run-trophies` adds more | Say a run never holds 7 trophies |
| Bare faces are a finding, though the client chose them (`STUDY_WORDS_LEAST`, `SmallFace`: rules behind a hover) | Accepting rules behind a hover | A white words box with nothing in it reads as a fault. On Ruth's page the words are the choice | Say bare faces are fine |
| The drawer below the grid is worst 1 and the harness's | A client finding | 900 by 600 is off the grid; the width rule is the shell's | Answer the ask, or decline it |

## Done, and open

**Done:**

- The sweep: 160 frames at the five grid sizes, and 42 frames at eight sizes off it.
- The mouse pass at 1024 by 768.
- Three live runs by mouse with resizes.
- The trophy states.
- The four carried rows, read through this lens.
- One ask filed.

**Open** (all of the above findings; I fix nothing):

- Findings 1 to 8 are for the fixer.
- `G2-drawer-narrow` waits on the harness.
- Not run by me: the gate (`pnpm yard check --stage G2`) and the input loop. Both are the integrator's and fixer's.
  The live runs never reached a shop buy, a rest, a boss or Acts 2 and 3. Those pages were read on their frames.
