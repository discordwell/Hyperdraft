# T7 r1 p0: unit-2-fight

The fight unit of the slice of `delve` (*The Buried Sun*). Lane: graphics (`yard-trunk-lanes/graphics`). My changes are
uncommitted. Paths are from the lane's `yard/` folder.

**In one line.** The fight page is built to the architect's contract (`games/delve/client/shape.tsx`). A card is laid on
the course by a drag or by two clicks. A laid card is lifted with one click. Work, or the W key, fires the row. Each
block shows what fires there, at which tier and how many times. A block that refuses a card says why, in the course's
own words.

## What I wrote

| Path | What it holds |
|---|---|
| `games/delve/client/table.tsx` | The pure parts: the layout, `sceneOf`, plates, intents, a foe's marks, card faces, the forecast's marks, `layFor`, `rowShown`, `firingAt`, `digForecast` |
| `games/delve/client/course.tsx` | The course row: blocks, built things, rime, the seam and the noise rings on the face, laid cards, the forecast's marks, what stands beside the course, Work |
| `games/delve/client/fight.tsx` | `Fight` and `fightKeys`: the top bar, plates with Guard and the after-Work numbers, intents and marks, the rim of the light, the hand, the piles, UNDO, the refusal line |
| `games/delve/client/gestures.tsx` | `gestures` (the table below) and `handCard(uid)` |
| `games/delve/client/test/fight.test.tsx` | 15 tests |

`table.tsx` imports no React, so the tests read it in Node. The other units already wire my exports:
`views.tsx` uses `Fight`, `fightKeys` and `sceneOf`, and `index.tsx` uses `gestures`. `tsc -p games/delve/client` is
clean for the whole client.

### The gesture table

| Action | Gesture | Its control |
|---|---|---|
| lay | drag | from `[data-card-uid=N][data-card-zone="hand"]` to `[data-drop="block:<at>"]`. A click on the card, then a click on a block, does the same. |
| lift | click | the laid card's button (`data-action-key="lift:N"`) |
| work | click | `[data-control="work"]` at the course's far end. The W key works too, and Work's tooltip names it. |
| inner | click | the control that carries its key |

When a 2-wide card is dropped on its second block, it is laid from the block before (`layFor`), so a Mattock dropped on
the face still reaches the face.

### What the page shows, by the contract

- **Stage (`sceneOf`).** Wren is `hero`. Each foe is `look.figureArt(enemy)`. A foe is `dark` while it stands unlit on
  the Fell. Each told arrival is a dark `waiting` figure at the rim. The backdrop is `look.backdrop(place)`, and
  `bandTop` is set.
- **Course.** Each block is drawn by `look.block`. Each block is `data-drop` and `data-zone` `block:<at>`. A built thing
  is drawn by `look.built` with its number: `VALUE.wall` for a wall, `VALUE.spike` for a spike, and a dashed chip for a
  wall that lies flat. A frozen block has a chip. The face shows `VALUE.seam`, the ore a laid digger would take, and
  `look.rings` as the noise will be after this row. A Lampstone that stands beside the course is in `ZONE.beside`.
- **Forecast.** `VALUE.fireTier(at)` is shown as the tier's material block and a number. `VALUE.fireTimes(at)` is shown
  as ×N when the block fires more than once. While a Work replays, the block firing is lit, and a card that stands is
  drawn built once its fire comes. The light goes off when the turn's discards begin.
- **Plates.** Health bar inks are by owner: `hero`, `enemy`, and `villain` for `delve_stowe` (all are in the look
  unit's skin). Guard is a shield the fight draws at the plate's left (see the ask below). `VALUE.afterHp` and
  `VALUE.afterBlock` show, dashed, only when the Work as laid would change them.
- **Intents and marks.**
  - Intent chips come from the parts, with a hit's flags as their own chips: batter, reach, and rime with its count.
  - A hidden intent is the shell's dashed stamp.
  - Each foe's marks (front, lit or dark, night thing, snap N) stand beside its intent. On the Fell, the dark mark's
    tooltip says that its hits get past Guard.
- **Rim.** Each told arrival shows its health (`valueField.hp(toldFigure(k))`) and when it comes. A dashed chip shows
  what this row's noise would wake, when it would wake something.
- **Hand.** Each face is a line of glyphs: its width as blocks, its tier, and its numbers at that tier. The pack's
  sentence is the card's tooltip. The draw, discard and out-of-the-fight piles carry `data-zone`, and their counts stay
  blank before the first turn.
- **Left out.** The page draws:
  - no energy, timer or `data-turn`;
  - nothing of the fight before the presented view holds it;
  - no plate, mark, intent, Guard or told chip before its figure stands.

## Verification

- `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/fight.test.tsx`: 15 passed.
  - The layout holds 8 blocks, Work, plates, piles, UNDO and 10 cards inside the design box of every size of
    `SIZE_GRID`, with no part over another.
  - A course that widens moves only Work.
  - Each block's tier and fire count come from the pack's own `forecast` on Wolves at the Fold: Cairn, Read the Grain,
    Pick.
  - A drop resolves to the lay that the gesture names. A wide card dropped on its last block is laid from the block
    before it. A refused block gives the course's words.
  - Every lay is a drag. Every other action is a click.
  - A card face shows its width, its tier and its numbers at that tier.
  - Batter, reach and rime are chips on the intent.
  - The Fell's dark mark says that the foe's hits pass Guard.
- **A scratch build**: vite `--outDir` in my scratchpad, so it never touched `packages/shell/dist`. I served it on
  port 4871 and closed the server afterwards.
  - I played fight 1 by mouse at 1024x768. A drag lays a card. A click on a card, then on a block, lays it. A drop on
    a taken block springs back and says "Lampstone is already on block 1". W works the row. Wren took the wolf's snap.
    The Lampstone moved beside the course and lit the second wolf.
  - The page reported no errors and no fold mismatch.
- **All 40 scripted fight frames** of the frames unit, at 1024x768, 1280x720, 1440x900 and 1920x1080, checked by my own
  script (not the gate):
  - no legal action without its control;
  - no control, number or drop target outside the window;
  - words at rest 8 to 20 (the deck drawer frame 25), against the 30 in `harness/targets.ts`;
  - smallest text 11 px.
  - I looked at `hall-8-row` (8 blocks, a 2-wide Mattock, 3 cards left in the hand), `fell-told`, `tor-flat`,
    `salt-row` and `fight-aim` by eye.
- **Fixed after looking:**
  - Every starter card drew "+", because core's `upgraded` is true for any tier above 0.
  - The refusal line ran off the left edge.
  - Aim buttons lay under laid cards.
  - Told chips did not wait for their figure.
  - The lit block stayed lit through the foes' turn.

I did not run `pnpm gfx`, `gfx:input` or the gate (the integrator's).

## Asks

- **Filed `T7-plate-guard`, to harness.** The shell's `Plate` shield tooltip is fixed as "Block N. Taken off a hit before
  health." Delve's word is Guard (LN32 (3)), so the fight passes the plate block 0 and draws its own shield with the same
  field. Wanted: the plate takes a game's word for its shield.
- **Answered `T5-course-screen-r3`** with `pnpm yard ask --answer`.
- **Not mine:** `T3-course-screen` and `T3-course-screen-r2` are the integrator's, from the screens unit's draft.
- **No change to `shape.tsx` asked.**

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A hand card's face is a line of glyphs at its tier, with the pack's sentence as its tooltip | The pack's full text on the face | The Drystone Wall's text is 40 words and cannot fit a 96 px card. L74 and LN34 put sentences behind a hover. | `faceOf` in `table.tsx`: set `text: c.text` |
| The fight draws its own Guard shield | The shell's Block shield | The shell's shield names "Block" on every fight (LN32 (3)) | Pass the block to `Plate` and delete `GuardShield` once `T7-plate-guard` lands |
| Starter cards are not drawn as upgraded | Core's `upgraded` (any tier above 0) | Every starter card is slate, so all of them drew "+". The tier mark says the tier. | `faceOf`: `upgraded: c.upgraded` |
| The stage ends at the figures' feet. Plates, then the course, lie below it on the page | The course drawn inside the stage's picture | The backdrop is drawn for the stage's rect with its own floor, as the template's is. The plates must stand under the figures. | `fightLayout` in `table.tsx` |
| A refused lay's words show for 2.6 s over the forecast's row, as page state | The shell's status line | The shell's status line is read to screen readers only | `REFUSAL_MS` and `refusalBox` in `fight.tsx` |

## Open

- **Three wide figures overlap at 1024x768.** In `fell-told`, the wolves stand closer than their art is wide. The
  layout spaces foes by plate width. Lookers judge whether a pack reads as a pack or as clutter.
- **The face's glyph line needs a cold read (LN34).** The faces use →, →→, ←, "far" and "all" for where a card reaches.
  A newcomer has not read them yet.
- **The fallback for a chassis action in a fight names the button by its key's verb.** Delve offers no such action
  today, so no frame shows it.

## Left

- `pnpm gfx --game delve`, `pnpm gfx:input --game delve` and `pnpm yard check --stage T7 --game delve` on one build:
  the integrator's.
- `T3-course-screen` and `T3-course-screen-r2`: the integrator, from the screens unit's draft.
- The lookers' play by mouse at 1440x900 and 1024x768.
- Course numbers (wall health, the seam) change when a Work settles, not cue by cue: the architect's open item. Core's
  mech event names no block (ask `T7-mech-about`).

## Late notes

I read LN1 to LN35 at the start, at each append to my notes, and before finishing. No row was added.

- **Taken:**
  - **LN7**: no name, word or look of one game is used. Creatures and blocks are drawn by the look.
  - **LN9**: the fight draws no creature, and blocks come from `look.block`.
  - **LN17**: the shell's Block word is an ask to harness, not an edit.
  - **LN31 (2) and (3)**:
    - a card's width is on its face;
    - batter, reach and rime are on the intent;
    - several cards are laid by gesture, then one Work;
    - a refused row says why;
    - the first game's words are gone: Guard replaces Block.
  - **LN32 (3)**: Guard is the one word.
  - **LN33**: smallest text 11 px, and nothing lies over the hand.
  - **LN34**: every string is held to `WORDS.md`.
- **Not mine:**
  - LN1 to LN4, LN6, LN8, LN10 to LN16, LN18 to LN24, LN26 to LN30 and LN35: other stages' rows.
  - LN5: the motion and look units'.
  - LN25: the engine unit's.
