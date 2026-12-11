# T7 r1 p0: unit-6-look

Stage T7 (the slice) of `beast`, round 1, the unit "look" of the architect's plan. Lane: graphics
(`yard-trunk-lanes/graphics`). Uncommitted, as the brief says. Paths are from the lane's `yard/` folder.

## What I did

Four files, all mine by the architect's table, built to `games/beast/client/shape.tsx` with no change to it.

- **`games/beast/client/skin.tsx`**: the gloss skin (`gloss`, `skins`).
  - `PALETTE`: the packet's inks by the style kit's names (`kit.py`, `frame.py`). Some inks have a second name a reader
    of the packet would look for: `chalk` for `pink`, `slate` for `door`, `hazard` for `lemon`.
  - The game's tokens: every ink as `--game-ink-<name>`, plus the template's grid names and `band`.
  - `tokens.frame` for his video: the paper page, the window's line in the ink, his pink for the face's ring and the
    Route bar's fill, steel for the trough, and captions in paper on the ink's green.
  - The card's two slots:
    - The Loud number is a speaker with one wave for every two points of Loud, up to three, and the number. A quiet
      card shows the speaker alone. Its tooltip says "As it is played, every loose thing takes N Fright."
    - The rarity is the punched tag: one, two or three holes, in steel, slate or his pink. It hangs above the card's
      top edge, so it covers no word.
  - Fonts: DIN Alternate for display, Avenir Next for words. `DRAW` is kept for the template's names.
- **`games/beast/client/glyphs.tsx`**: all 61 names of `GLYPHS`.
  - Each glyph has one line in the current colour and flat packet inks where a thing has its own.
  - The plan's marks are the guards' grease pencil. A Hard room's cross is ringed in their red.
  - His things are in his chalk: the tally, the tick, the walked-past arrow, the play triangle, the cage's tag.
  - Panic is a jolt on a plate. No sweat drop is drawn (LN19, LN28).
- **`games/beast/client/art.tsx`**: `art`, `stage` and `look`, plus `FINAL_NAMES`, `figureScale`, `planRowY`,
  `PLAN_ROWS` and `standInFamily`.
  - Every final of `art-runs/yard-beast/final/gloss` is read by an eager `import.meta.glob`, so the packet's batch is
    drawn once it is kept. The packet unit repainted `boss_1` and `runner` while I worked, and the tests read the new
    files unchanged.
  - A figure is drawn by its art id (`THING_ART`, `HERO_ART`) or by its content id (`beast_moth`).
  - Stand-ins in the packet's inks are organic shapes, never boxes:
    - the Beast;
    - an office chair with eyes in its back;
    - a rat swarm;
    - the Hall Monitor, pale in a guard's cap with a cyan sash;
    - drain hands coming up through a grate;
    - the thing with a thousand eyes, pale with afraid eyes;
    - a night guard with his net;
    - a hall moth;
    - a heap for any other key.
  - Drawn in code:
    - `map/act<n>`: the plan sheet (described below);
    - `face/host`;
    - the Deep Cells' hall, wherever no plate is kept;
    - the intro's second picture until it is painted: the Porter holding a door, and the Beast;
    - other story pictures, card pictures (his chalk tally on green paint) and trophies (a padlock, a tally stick, a
      tin, a bullhorn, or a cup with his ribbon).
  - `stage`:
    - poses: a painted figure lists only the poses it has, idle first. A stand-in lists idle, attack, hit and defeat.
    - looks: `{ hit: "flash", defeat: "stays" }` for every figure.
    - backdrop: the plate where one is kept, else the hall drawn for the stage's size. The pool is drawn as rings.
  - `look`:
    - `figureArt` gives `enemy/<THING_ART id>`. `backdrop` is `bg/cells/hall` for every case.
    - `cardArt` maps three of the pack's cards to the style's pictures: Last to Leave, A Prize Nobody Asked For
      (`the_prize`) and Day One Hundred (`hundred_days`). It also maps any later final named `card.<content id>`.
    - `heldDoor`: the door frame round the figure's box, two thick bars with wide gaps, the steel leaf ajar, and his
      chalk tick.
    - `tally(n)`: his chalk in fives, laid in as many rows as fit the box.
- **`games/beast/client/test/look.test.tsx`**: 24 tests, green.

**The plan sheet (LN21 to LN23).** It is pale paper held by four pins, with slate-blue rules row by row and the rows
numbered 1 to 12 down the margin. The numbers are the bible's, and they stand at the y where the shell's `RunMap` lays
each row. Columns A to G run across the top, and a title block sits in the bottom-left corner. It draws no room: the
map's stops are the rooms, so the sheet cannot disagree with the run.

**Checks run on my paths.**

- `tsc -p games/beast/client` and `tsc -p games/beast/client/test`: no error in my four files. The remaining errors
  are in other units' files, which are half-written.
- `vitest … test/look.test.tsx`: 24 passed.
- The shell's colour lint (`packages/shell/test/theme.test.ts`) finds nothing in my files. It fails today on
  `dress.tsx` (literal colours), `test/dress.test.tsx` and a comment in `pen.tsx`. Those belong to the other units.
- A contact sheet of every drawing and glyph, on paper and on the deep green:
  `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-6-look/sheet.png`.
  Looking at it found one fault: the dare's pips vanished on the dark ground. They are now always the ink.

## For the integrator and the other units

- **The dress unit.** `dress.tsx` holds colour literals, which the colour lint refuses. Each one is already an ink of
  `PALETTE`:
  - their `line` is `ink`;
  - `chalk` is `chalk`, and `chalkLight` is `chalkLight`;
  - their `steel` (#566ab6) is `door` (also named `slate`);
  - `rivet` is `steel`;
  - `steelRing` is the new `doorLight`.
- **Card slots.** The skin's `card.cost` draws `CardFace.cost` as the Loud number, so the fight unit should pass the
  Loud number as `cost`. A null cost draws nothing. The rarity slot replaces the shell's printed corner, but the shell
  still draws an uncommon's frame in slate and a rare's in his pink.
- **Figure sizes.** `figureScale(key)` gives a figure's height beside the Beast as the style stood it (from the
  manifest), or the stand-in's size. It is not in `Look`, so the fight unit can call it from `art.tsx` if it wants
  the style's sizes. It is not a contract change.
- **The run page.** The plan sheet is pale paper. RunMap lays its veil of `--ink` (0.35 unless the pages unit sets
  `veil`) over it so its paper paths read.
- **Stand-ins drawn this round:**
  - the office chair, the rat swarm and the Hall Monitor;
  - the drain hands and the thing with a thousand eyes, until the packet's batch is kept;
  - the intro's second picture (`panel/intro_2`), until it is painted;
  - every trophy, because no painted trophy is one of the pack's.

  A caught stand-in stays in its drawing, leaning back. A painted thing with no caged picture yet (the office guard
  drawn as the Night Guard) stays in its painted hit pose, by the shell's rule, and is never swapped for a drawing.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The skin's `hot` is the lemon highlighter, and `focus` is his chalk a step lighter (`chalkBright`) | `hot` his pink (his route), `focus` the lemon | RunMap fills the stops open now with `--hot`, and the packet keys "Open now" as the lemon wash. His pink focus ring reads 2.99:1 on the deep-green ground, under 3. `chalkBright` reads 3.5:1 there and 3.1:1 on paper | Swap the two tokens in `skin.tsx` |
| 2 | The Hard room's mark keeps the guards' red ring | Ring it in lemon, so no red is anywhere | Packet section 4 and its key draw it red, and red shows on the plan alone. A test holds the red to the `hard` glyph and keeps it out of every lead token | Set `PALETTE.lemon` in the `hard` glyph |
| 3 | A painted figure lists only its painted poses | List all four poses for every thing | The actor draws a pose that is not listed as its idle (`actors.ts`). The director falls into the hit pose when there is no defeat. Listing an unpainted defeat would swap the painted guard for a code drawing when he is caught | `posesOf` in `art.tsx` |
| 4 | The finals are read from the folder (`import.meta.glob`) | A named list, as delve has | The architect asked for it. The packet unit repainted finals during this unit, and the build, the tests and the wiring check (vite's runner) all read the folder | Replace `FILES` with a list |
| 5 | Three card pictures are mapped to the pack's cards | Looser matches: Do Not Hide to Found You!, Back to Your Cells to Everybody Back In | The subjects in `art/tables.ts`: the other five pictures show no card of the pack | `CARD_FINAL` |
| 6 | The faces are DIN Alternate and Avenir Next | DIN Condensed, as in the style's mock screens | Measured from the font tables: DIN Condensed's capitals sit 0.14 em above centre at line-height 1 (delve's Rockwell fault), while DIN Alternate's centre at 0.497 | `FACES` |
| 7 | The rarity tag hangs above the card's top edge, and starters and given cards have none | Inside the top-right corner | The shell leaves no room in the title bar for a common's mark, so a tag inside would cover the end of a long common title | `Tag` in `skin.tsx` |
| 8 | Every fight stands on the plate `bg.cells.hall` | Vary the plate by case | The pack has Act 1 alone. The guard post's plate is a bare wall whose floor is too low for feet | `look.backdrop` |

## Open

Nothing of my own.

## Left

- The look on a real build: `pnpm gfx`, the input loop, the screens and the gate are the integrator's.
- The batch's pictures, which are the packet unit's. Its new finals are drawn by name with no change here.
- The plan's row numbers follow RunMap's layout as it is today (`mapLayout`, its stop size and its pad). A test holds
  the plan's 12 rows to the dealt map, but a change to RunMap's sizing would move the numbers off their rows.
- Not this stage's: a final named by its art id, not its content id (`char.hall_moth.*`, `char.office_guard.*`,
  `char.boss_1.*`), reads as "the figure of no enemy" to `screen.wired`, a gate at G4. The art stage moves those rows
  to the pool's ids (`art/tables.ts` says so).
