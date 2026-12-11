# T7 r9 p0: unit-3-pages

The unit "pages" of the architect's plan (`run/results/T7/r9/p0/architect.md`), in the graphics lane at
`yard-trunk-lanes/words`. Paths are from the lane's `yard/` folder. Nothing is committed; the integrator takes the files.

## What changed

My four paths, and nothing else in the lane:

- `games/delve/client/grid.tsx`
- `games/delve/client/views.tsx`
- `games/delve/client/bar.tsx`
- `games/delve/client/test/pages.test.tsx`

**The run page is the place (B5.27-run-page, LN46).** `RunSection` draws the voxel run's section (`RUN_ART`, served by
the look's art table from `bg.run.section.webp`) from over the house's roof to the foot of its cut face. The act's
layer is drawn in a window cut into that face:

- The window is aligned to the plate. The top cell of the layer stands under the hole in the turf by the door, and a
  row is one of the plate's blocks (72 plate px at six rows). `SECTION` in `grid.tsx` holds the plate's layout, which I
  read off the final. A PIL mock of the real geometry is in my scratch (`mock-real-1024.png`).
- The cells take the section's own strata inks (skin.tsx `RUN`: violet soil, blue stone, the caves' teal; `open` where
  the lamp reaches, `shut` where it does not, `--game-hollow` for a dug cell). The window reads as the face cut open,
  not as a panel over a picture. Seams are 3 px in the key ink.
- Wren stands in the last row dug (`data-here`), in her idle final.
- The row being dug shows its ways on as faces in the light. Each is ringed (`--focus`) with what waits behind it.
- Every other face of that row, and a column of rock beside the layer on each side, is shut rock: the `shut` glyph and
  a tooltip, with no control.
- The boss's cell shows the boss's figure (the Great Tor's stand-in until it is built).
- No `data-stop` or `data-path` is drawn: delve declares no map.

**The harder way (B5.24-harder-shown).** It has a rose ring, `data-way="elite"` (the game's word for an elite, which
`screen.harder-way` reads as the mark), the word "Harder" on the face's foot, and what it pays hung under it.
`Cell.pays` is what `packages/sim/src/fight-pay.ts` `payWords(payOf(...))` gives the harder fight beyond every plain
way on the page. It is imported, not copied, and the client's build resolves it (`@yard/core` from `packages/sim`'s
own `node_modules` is the same `packages/core/src/index.ts`). A plain way carries `data-way="fight"` (or `on`) and
neither of the other two marks. The tooltip says the pay in a sentence ("Win it for the shield-bearer's shield.").

**Other changes:**

- **The King's Folk** are counted as the plural they are: "Three of the King's Folk", "one of the King's Folk" (ask
  T4-pack-names). The old story's "Hungry" special case is gone.
- **A relic offered** (a boss's, or an elite's once one pays it) is drawn with the shell's `ThingOffer`, as the client
  template draws it. `rewardParts` gives each relic its take's key. Delve has no relics today, so no page shows one
  yet.
- **The ending** is in *The King Below*'s words. Won: "That night, nothing comes up out of the ground." (story section 8,
  the ending's last line). Lost: "You fall, and his things go on to your door."
- **The bar's ore** fills each metal's nugget with the skin's ink for that metal by its name
  (`var(--game-metal-<tier name>)`, the look unit's `METAL`: bluesilver periwinkle, lake-iron jade, roots-metal rose).
  Before, it used the print's azure, rose and gem light, which named no tier.

## What I kept from r7, and why

- **The leads board as the run page's data**, the cells centred in the row, and `dugOf`, `layerOf` and `cellsOf` as
  the slice reads them. The story's run layer is A1's (LN28). The contract's `DugOf` has no model, so a way cannot be
  centred on Wren's column without a shape change.
- **The forge** beside the layer on the run page and under the cards on the reward, with its fixed columns, kept rows,
  short line and first-before-the-fight line. These are the r3 to r7 fixers' rulings, and nothing replaces them.
- **The run page's caption**, the place's name and "Choose where to dig.", now in the pack's names.
- **Every export other files and tests read**: `forgeOffers`, `forgeWords`, `offerWords`, `healedWords`, `nextWords`,
  `FORGE_FIRST`, `drawPileOf`, `discardOf`, `dugNow`, `oreWords`, `BAR_INK`, `metalName`, `layerOf` and `views`.

## Verification

- `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/pages.test.tsx`: 17 passed.
- `tsc -p games/delve/client` and `tsc -p games/delve/client/test`: no error in my four files.
- The new tests in `test/pages.test.tsx`:
  - **The harder way, in each act and at every size of the grid**, rendered through the shell's `Page`. It carries
    `data-way="elite"`, "Harder" and every word it pays beyond the plain ways. Its joined text keeps each pay word
    whole. A plain way carries none of these.
  - **Shut faces**: they are counted, and none is a control or inside one.
  - **Every legal action of a run page** has a control, at every size of the grid. This covers the act 1 and act 3
    boards with the elite on offer.
  - **Wren** is drawn once, in the last row dug.
  - **The section** is drawn over `bg/run`, with no map attribute.
  - **No old place or foe name** is on the run page.
  - **The window** stands inside the section, under its shaft, at every size of the grid, and the section fits the room
    the forge leaves.
  - **The King's Folk** are counted as a plural.
  - **Relic takes** each get a control.
  - **Each metal's ink** is the skin's for that metal.
- **Two regression tests are red without their fixes** (shown by mutating `grid.tsx` and restoring it):
  - "counts the King's Folk as the plural they are", without `isFolk`.
  - "marks the harder way…", without the space between "Harder" and a pay. The walker joins a control's text, so
    "HarderThe shield-bearer's shield" lost the word "the".
- **The one-choice probe**: a greedy bot ran 24 seeds and met 176 board pages. None offered a single way on (2 or 3
  ways on each). 153 offered the elite beside a plain way. So I filed no ask for a page with one choice.
  The probe is in my scratch (`probe/boards2.ts`).
- Not run, as the architect assigns them to the integrator: `pnpm gfx`, `pnpm gfx:input` and the gate. I did not
  open the page in a browser, because the screens unit holds the one browser slot.

## Asks

- **Filed, to the harness: T7-pay-title.** `screen.harder-way` takes the lead's title out of a way's words before it
  looks for the pay. So a pay named after its own fight is never read as drawn: "The shield-bearer's shield" on The
  Shield-bearer leaves only "s shield". T7-elite-pay asks A4 for named things, which may carry their fight's name too.
- **Closes for my part:** T4-pack-names (the grid's counts and the run page's names). Fight and words hold the rest of
  it. The integrator answers it.

## For the integrator

- `test/rendered.test.tsx` "fills each metal's nugget with that metal's ink" (the fight unit's file) still expects
  `var(--game-ink-azure)` and `var(--game-ink-gem-light)`. It now reads `var(--game-metal-bluesilver)` and
  `var(--game-metal-roots-metal)`, and it means the same: each metal its own ink. It is the only rendered test my
  change turns red. The other 17 red tests there are the starter's and the old names'.
- `SECTION` follows the plate `bg.run.section` as built. If it is built again with another layout, the crop, the
  shaft and the face move with it.
- With the house on top, a cell is 54 px at 1024 by 768 and 66 px at 1440 by 900 (r7's were up to 101 px). The ring
  and the foe's figure are about 42 and 34 px.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The layer is drawn in a window cut into the plate's face, aligned to its shaft and rows, in its strata inks | The plate as a full-page backdrop with the grid over it; or a plate built with no tunnel | The plate has its own tunnel, ways and harder face baked in, in perspective. Over them, a grid shows two layers that disagree. The window hides them and continues the face's bands. A bare plate is the built unit's, not this round's | `RunSection` draws the plate alone and `DigGrid` beside it |
| The harder way's mark is `data-way="elite"`, with "Harder" seen and its pays hung under it | "elite" as a seen word | The architect's ruling and packet section 8 ("Harder" with its pay by name). The check reads an attribute as a mark | Show `Words.eliteLead` on the face |
| No ask for a page with one choice | File one to A1 anyway | 0 of 176 board pages offered one way on (greedy bot, 24 seeds) | File it when a recorded page shows one |
| The ending's lines: the story's last line when won; "You fall, and his things go on to your door." when lost | Keep the buried-sun lines | LN48 dropped that story; story section 8 gives the won line; the lost line is in the narrator's voice (VOICE.md) | Change `ENDING` in `views.tsx` |
| The bar's ore takes `--game-metal-<name>` | Keep the print's three tokens | The look unit's skin names each metal's ink by its tier name for the run bar's ore. Packet section 7 gives the ladder | `metalInk` returns the print's tokens |
| The boss's cell shows the boss's figure | r7's elite glyph | Each way already shows what waits behind it (r7 F6). The boss is the act's goal | `BossCell` draws the glyph |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing: LN1 to LN111, with no new
rows. Each row is in the result, with how it was taken or why it is not mine.

## Open

- **`screen.harder-way` fails on content.** Delve's elites in acts 1 and 2 pay nothing a player sees beyond a plain
  fight (ask T7-elite-pay, A4's). The page draws whatever they come to pay.
- **A pay named after its fight is not read as drawn** by `screen.harder-way` (ask T7-pay-title, the harness's).

## Left

- The integrator's steps: fix the rendered test's ink literal, run `pnpm gfx`, `pnpm gfx:input` and the gate, and
  answer T4-pack-names.
- Seeing the page drawn: the lookers at 1440 by 900 and 1024 by 768. I checked the page only by markup and a mock.
- A relic offer is drawn, but no delve page shows one until the content has relics.
