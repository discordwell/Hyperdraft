# T7 r1 p0: unit-5-look

The look unit of the architect's plan (`run/results/T7/r1/p0/architect.md`), in the graphics lane of `only-skating`.
My changes are uncommitted. Paths are from the lane's root. No picture is painted (LN372).

## What is in the lane now

- **`yard/games/only-skating/client/skin.tsx`**: one skin, `zine`.
  - `PALETTE` holds the style's inks, value for value from the composed screens' script
    (`art-runs/yard-only-skating/style/hot-rose/compose/frame.py`), plus the parties' shades. Every ink is also a
    `--game-<name>` token (`--game-uv`, `--game-rose-deep`). The template's run-layer tokens are kept.
  - The interface is paper cut-outs on the key ink. Hot rose is Scuff's: her health, the `hot` fill, the focus ring.
    Cyan marks an uncommon card's frame and rose a rare's.
  - The stage draws a rim of bare paper round every figure (`keyline`). A hit flashes paper; a defeat is `split`.
  - `GROUND` is the dark ground (LN314 finding 1). The owner's finish pick (`T6-finish-pick`) is one swap here.
- **`yard/games/only-skating/client/art.tsx`**: `art`, `stage`, `look`, plus `LIFTS`, `VEILED` and `FINAL_NAMES`.
  - **Finals.** All 33 finals are read through vite's glob and drawn by the shell's call for each name. Scuff is `hero`
    and `player` alike (LN331). The Sentry (`knight`) is drawn by the Unbending's final. No other final is lent.
  - **Stand-ins.** A figure with no final is drawn in code, one drawing for each pose, served through `figure()`.
  - **The dark ground.** Act 1's and Act 2's plates and the stash are each served as a picture at the plate's own size,
    1672 by 941: an SVG holding the plate inline, its ground below the place laid over in the key ink. The stage covers
    the picture at its own shape, so a resize never stretches it. The dome keeps the story's bright noon.
  - **Scuff's air.** Her poses are idle, attack, hit, `pop` and `seven_twenty`. `pop` is her painted attack raised
    0.28 of her height; `seven_twenty` is raised 0.5, with four half-turn spin lines drawn round her at her own scale.
  - **Bosses** get five poses: idle, attack, contact, hit, defeat.
  - **`RENDERER` stays null** (LN329, LN343, LN369). The stage handoff file LN369 names gives no commit for this game.
- **`yard/games/only-skating/client/standins.tsx`**: every figure, plate and picture with no final, in the packet's
  inks.
  - Figures: 23 foes are drawn by their party's silhouette and prop. The Pay Wagon, Gristle and Lord Alabaster also
    get a contact and a defeat pose. Scuff, Wheels and Velvet have stand-ins in case a final is missing.
  - Pictures: the intro's zine (720 up the pool's wall) and road (DON'T over the blots), the map page for each act, a
    case's plate, a scene's picture, a card's picture and a board part's picture.
  - Nothing carries a cue that LN281 or the packet's belongs table bars. The metal dead are silver.
- **`yard/games/only-skating/client/glyphs.tsx`**: every `GLYPHS` name and all 15 `PARTY_FACES` faces. Extra names:
  `unread`, `left` and `waits` (the shell's defaults) and the trick kinds `flip`, `grind`, `grab`, `plain`. The gods'
  glyphs (the debt, each gift, Dues) are edged in ultraviolet. Health and Energy carry rose.
- **`yard/games/only-skating/art/tables.ts`**: words for `panel.intro_zine` and `panel.intro_road`, taken from the
  bible's `a1-intro` `when` lines. `pnpm art:handoff` now gives each one a subject. The run was in my scratch; the
  report-folder handoff is the integrator's.
- **`yard/games/only-skating/style/poses.json`**: `code` adds `seven_twenty` and the slug of every card she can play
  (LN331). This is the list of poses the 3D stage needs. The art check's reader parses it.
- **`docs/yard/only-skating/style/packet-hot-rose.md`**:
  - Section 4 gains "As built in the slice".
  - Section 6 gains the poses the beats name.
  - Section 7 now lists the stand-ins.
  - A new section 12 lists every stand-in and the T6 referee's LN314 notes for Codex.

## Tests

`yard/games/only-skating/client/test/look.test.tsx`: 23 tests, passing. `tsc` is clean on the client, its tests and
the art project. The shell's colour lint (`packages/shell/test/theme.test.ts`) passes. What the tests hold:

- Every glyph and face is drawn and has a title. The gods' glyphs carry ultraviolet; the run bar's glyphs do not.
- Every final is a file on disk, drawn by the shell's call for its name, from its own file.
- Every foe of the pack draws each of its poses. Each stand-in pose is its own drawing. No two parties share a
  drawing.
- No ink is red, orange or near black, measured by the art check's own method. The silver is cool (b* under 0).
- Act 1, Act 2 and the home stand on the dark ground, served at the plate's real size (read from the WebP headers);
  the dome does not.
- The skin's text pairs clear `screen.contrast-floor` (read from `targets.ts`).
- The 720 is drawn at her idle's scale. Every playable card has its slug in `poses.json`, so a card added to the pack
  fails the test until its pose is listed.

I fixed no defect in code I did not write, so no regression test names one.

## Asks

- **Filed `T7-faces` to harness.** The packet sets type in League Gothic and Courier Prime, but no shell game can load
  them (`yard/packages/shell/src/ui/fonts.ts`). The skin uses the shell's system faces.
- **Filed `T7-cost-slot` to harness.** A skin's `CardSlots.cost` is given only the face, so a cost drawn in a rose ring
  would lose the unplayable look. The cost is the shell's ink disc.
- **For the integrator** (shape.tsx is not mine): `GLYPHS` could gain `flip`, `grind`, `grab` and `plain`.
  `glyphs.tsx` already draws them. The fight unit now maps a trick's kind onto `stairs`, `rail`, `hold` and `line`,
  so a flip chip wears the same glyph as a stairs spot.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The dark ground is the plate inlined in an SVG at its own size, served as a picture | A drawn backdrop, or an ask to the shell for a ground veil | A drawn backdrop is stretched during a resize, then redrawn (`stage/app.ts`), a visible pop with a painted skyline. A picture keeps its shape. It costs about 0.5 MB of inlined plates | `VEILED` in `art.tsx`, `GROUND` in `skin.tsx` |
| Acts 1 and 2 and the home are dark; the dome stays bright | Darken the dome too | The T6 referee asked for Acts 1 and 2. The story's dome is sun-bleached noon | Add `bg/dome/plinth` at 0.448 to `VEILED` |
| Each stand-in pose is its own drawing, served through `figure()` | One drawing that the shell leans for each pose | The architect: "each stand-in has idle, attack and hit". mothlight serves drawn poses the same way | `figureUrl` in `art.tsx` |
| Scuff's air is her painted pop, raised; the 720 adds four spin lines | No air in 2D | Packet section 6 and the stage handoff both ask for air from the pop | `LIFTS` and `AIR` in `art.tsx` |
| Focus ring and `hot` are rose | Focus ring in another ink | Rose is "what she touches" | `focus` in `skin.tsx` |
| The intro panels' briefs carry the story's two hand-lettered words, 720 and DON'T | Leave the lettering out | The bible's `when` lines name them | `art/tables.ts` |
| The figures painted under the art run's own ids (`unbending`, `mentor`, `villain`) keep those names | Rename the finals to content ids | Renaming finals is the art stage's work (`art/tables.ts` says so) | The art stage's rows |

## Late notes

53 rows read at the start, at each note and before finishing; none was added. How each is taken is in the result.

## Open

- The intro's zine and road pictures, all 23 stand-in foes and the map pages wait for Codex's pictures. The stand-ins
  are listed in packet section 12.
- The kept Attendant final reads as bone (LN314 finding 4). The stand-ins are silver; the repaint is Codex's.
- `screen.wired` is not in T7's gate. It would flag `char.unbending.*`, `char.mentor.idle` and `char.villain.*` as
  figures of no enemy, because the art run's ids are the style stage's. This was already the case before this unit.

## Left

- The integrator runs `pnpm gfx` and `pnpm gfx:input`, then the screens tool, the stage sample, the second art
  handoff and the gate.
- If a Codex commit for this game is named, the integrator sets `RENDERER` in `art.tsx`.
- The owner picks the finish (`T6-finish-pick`).
