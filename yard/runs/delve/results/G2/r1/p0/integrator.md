# G2 r1 p0, the integrator: the six units joined, the loops and the gate

Lane: the graphics lane of delve (`yard-trunk-lanes/words`, branch `yard/delve/G2`, base `50f092f36`, head
`b63498bef`). Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p0/integrator/`. Notes: `run/notes/G2-r1p0-integrator.md`.
Paths below are from the lane's `yard/games/delve/` unless they start with `run/`.

## The result

On `b63498bef`, one build:

| Loop | Result |
|---|---|
| `pnpm gfx --game delve` | Green: typecheck, shell tests, 97 frames and 113 pictures with none failing, facts of 485 pages, the client suite. 325 s at a load of 128. |
| `pnpm gfx:input --game delve` | The resize sweep passes on all 8 screens. 34 input specs pass and 6 fail. All 6 fail on the shell's card fit (see Open). `play.spec` reaches the ending by gestures. |
| `pnpm game --game delve` | 38 of 39 steps pass (380 s). The one red step was the harness's `checks/screen/test/registry.test.ts`, whose setup failed under load. It passes when run alone. |
| `pnpm yard check --stage G2 --game delve` | 20 of 21 checks pass. `screen.clipping` blocks on 3 faces at 2560 by 1440 that the base already had (ask G2-fit-subpixel). Verdicts: `yard-trunk-lanes/delve/scratch/checks/delve/verdicts/G2.json`. |

The gate at the base (the architect's run) blocked on six checks. Five of them pass now: `screen.dress`,
`screen.map-shows-ahead`, `screen.resize-sweep`, `screen.scene-shown` and `screen.text-contrast`. The advisory
`screen.words-at-rest` failed 30 pages at the base and now passes.

## Checkpoints

Each unit's result is one commit, naming its paths. No file shrank by half.

- `983ee6ca2` architect (`client/shape.tsx`)
- `65f90e7a3` unit-1-fixtures
- `3d44cf3c6` unit-2-fight
- `33d2e1f55` unit-3-pages
- `5192659f8` unit-4-bar
- `4972d378e` unit-5-frames
- `0bb423239` unit-6-look
- Then five of my own fixes, listed below. The LN121 test landed in `b63498bef` beside the hint frames.

## Defects the joined build showed, each fixed with a regression test

1. **A hand card's peek covered Work.** On `fight-peek` at 1440 by 900, the frames runner read "move-on: work is
   covered by `<img in peek>`". `peekAt` stood a hand card's peek above the card, and Work stands there.
   - Fix: `client/peek.tsx`. `peekAt` takes the boxes in the way: the controls and the other cards of the card's layer.
     It keeps the first side that is clear, or else the clear place nearest the card. `c651b940b`.
   - Test: `test/peek.test.tsx` "from the hand, slides clear of a control and the laid cards…".
2. **The trader's removal row jumped on a resize.** The resize sweep failed on `service`: `removeCard:10` moved 526 px
   between windows 1050 and 1075 px wide, because the row wrapped by the window's width.
   - Fix: `client/views.tsx`. The row's width is set by its count of cards (`removeRowWidth`): at most nine a line, with
     even lines. Eleven cards draw as 6 and 5. `928d03e19`.
   - Test: `test/map-run.test.tsx` "lays her removal row in lines set by its count of cards…".
3. **A forge tile's peek was drawn in the tile's box.** The raised face was drawn at the tile's 150 by 60. With Names on,
   its words stood 29 to 49 px past their box (`names.spec`, `forge-peek`, every size).
   - Fix: `Peekable` takes `face`, the raised face's size, and the forge's three tiles pass the reward card's size.
     `2b1c74f8a`.
   - Test: `test/peek.test.tsx` "draws its raised face at a card's size…".
4. **LN121 was half done.** The skin set `card.frame: "game"`, but no card wrapper set its metal. Only the peek's raised
   face did, so every card's frame was drawn in the keyline's ink.
   - Fix: `Peekable` sets `cardFrame(card.tier)` on every card it wraps. Every card the client draws is in a
     `Peekable`. A card laid in its block passes `frame={false}` and keeps `LAID_WINDOW`'s frame. `a5f6a46ac`.
   - Test: `test/peek.test.tsx` "draws the card it holds in its tier's metal…".
5. **`page.says-true` read 16 claims as no legal action.** The 16 claims were `lay:3`, `lay:5`, `lay:6` and `lay:7`,
   each at blocks 0 to 3. The cause was in the frames. `hint-dig` pressed a lay and Work on the page, starting from the
   first turn's save, and the gate reads a frame's claims against its save. The new hand's lays were not legal there.
   - Fix: `client/facts.tsx`. The two hint frames are saved as the pages they draw. `hintNow` reads the lay and Work
     hints from the row and the turn, so a frame needs no press. `press:` stays for `reward-raised`. `b63498bef`.
   - Test: `test/facts.test.tsx` "draw the hints' frames from saves of the pages they show…".
   - Run alone, `page.says-true` now holds all 110,123 claims to the engine's step.

## What I looked at

I looked at these pages by eye at 1440 by 900 and 1024 by 768:

- `fight-peek` and `hint-fight`;
- `run`, `trader` and `forge-peek`;
- `boss-keepsakes`, `ending-summary` and `reward`.

The map reads as the act's place, with the harder ways marked. The peek stands clear of Work. The trader's row reads as
two even lines. The cards wear their metal: a tier-1 card's frame is stone.

## Asks filed

| Id | To | About |
|---|---|---|
| G2-fit-input | harness | The shell's Card fit and the input loop's `fill.spec` and `names.spec` measure a face's words differently. The hand's Drystone Wall fails both on every fight frame: at 13 px, where the spec's 1 px slack takes 14, and with Names on 0.83 CSS px past at 1440. It also fails Raise the Fold on `names-faces` at 1024 and 1280 (0.67 px). Not G2's: taking out the hand's `Peekable` or the skin's `card.frame` reads the same. |

## Decisions

1. **I fixed the five defects above in the units' paths myself.**
   - Not chosen: listing them as findings for the next round's fixer.
   - Why: each one failed the loop, the gate or a G2 row (LN121), and each was a contained change with its own test.
   - Overrule: revert the integrator checkpoints and list each as found.
2. **LN121 is applied in `Peekable`, once.**
   - Not chosen: spreading `cardFrame` in each drawer (`fight.tsx HandCard` and the cards in `views.tsx`).
   - Why: every `<Card>` the client draws stands in a `Peekable`.
   - Overrule: drop the spread from `Peekable` and add it to each drawer.
3. **The hint frames are saved as drawn.**
   - Not chosen: an ask that the gate's sweep read a frame's claims after `place()`'s presses.
   - Why: the hints need no local state to show, and the gate then reads every claim.
   - Overrule: put the `press:` tags back and file that ask.
4. **The trader's removal row holds nine cards a line.**
   - Not chosen: ten a line, which is what a wide window drew before.
   - Why: nine fit at 1024 (925 px), and ten do not.
   - Overrule: `REMOVE_LINE` in `views.tsx`.
5. **A peek stands at the clear place nearest its card.** It may stand over an empty block, which is no control.
   - Overrule: call `peekAt` without the boxes in the way.
6. **The 2560 clipping and the input fit specs are left on the harness's asks.** Delve's face text is not bent around
   the shell's measure.

## The build to play

From the lane's `yard/`, the last `pnpm gfx:input` built `packages/shell/dist/delve`:

```
node tools/play-server/serve.ts --dir packages/shell/dist/delve --port 4891
```

I closed every browser and server I started. My probe of the card fit is `probe-fit.ts` in the scratch folder.

## Open

1. `screen.clipping` blocks the gate. Burst the Vein and Read the Grain on `names-faces`, and Drystone Wall on the
   Names-on fight, each stand 1.33 px past their box at 2560 by 1440. The base already had this. The shell's fit
   rounds to whole pixels. Waits on ask G2-fit-subpixel.
2. Six input specs fail on the same fit, the hand's Drystone Wall and Raise the Fold. Waits on asks G2-fit-input and
   G2-fit-subpixel.

## Left

- The units' open items, each waiting on its ask:
  - A boss's keepsakes have no "none": G2-relic-none and G2-keepsake-leave.
  - A harder fight's single keepsake: G2-keepsake-leave.
  - The map's key words: G2-map-key. The map's direction: G2-map-down.
  - The seed: G2-seed. The run history: G2-run-history. Hints once a device: G2-device-flags.
  - The house's build: G2-house. The keepsakes in the pool: G2-keepsakes.
  - The run's counts: G2-run-counts and G2-dug-count.
  - The Neow line: G2-neow-words. The pool pieces' lines: G2-piece-lines.
  - Bread, stone and lampstone on the bar: A1-bread.
- The lookers' use of the built page by mouse, at two sizes, belongs to the next part.
