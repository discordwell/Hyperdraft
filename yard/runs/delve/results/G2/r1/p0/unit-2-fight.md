# G2 r1 p0, unit 2 `fight`

Lane `yard-trunk-lanes/words`, uncommitted. Paths written: `client/fight.tsx`, `table.tsx`, `course.tsx`, `turn.tsx`,
`slice.tsx`, `hints.tsx`, `test/fight.test.tsx`, `test/rendered.test.tsx`, `test/hints.test.tsx` (all under
`games/delve/`). `beats.tsx`, `gestures.tsx`, `test/beats.test.tsx`, `test/light-leaves.test.tsx` and
`test/first-fight.tsx` needed no change. Scratch: `yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-2-fight/`.

## Verification

- `tsc` on the client and its tests: clean.
- Whole client suite: 20 files, 494 pass, 1 expected fail (`suite-2.log` in scratch).
- `pnpm gfx --game delve --id …` on `fight`, `hint-fight`, `hint-dig`, `names-faces`, `fell-row` and
  `encounter-delve_fight_20` (my run of one frame each, caches only): green, with no word failures.
- I did not run the gate. It belongs to the integrator, after the whole `pnpm gfx` and `pnpm gfx:input`.

## For the integrator and the other units

- The composed `meadow` frame (`fell-row`) is the first fight's first turn with cards laid. It now shows "Then press
  Work." as a first-timer sees it. The art check reads that screen with the hint on it.
- Hints come back on every new run until the shell keeps a game's flags per device (ask G2-device-flags).

## Decisions

1. **The speaker's name moved out of the caption onto a tab.** Alternative: shorten the King's line through an ask to
   gameplay. Evidence: core lint 20 allows a line up to 12 words, and the King's line has exactly 12; the shell's
   `Captions` counted the name too and made it 14. Overrule: put `by` back into `Captions` in `fight.tsx StageLine` and
   ask gameplay for boss lines of 10 words or fewer.
2. **Hints only in the run's first fight.** Alternative: keep the dig hint in every fight until it is done. Evidence:
   screens.json says "Hints inside the first night's fight and the first dig". Scripted frames also load with fresh
   local state, so every fight frame with a Pick in reach would show it. Overrule: drop the `firstFightOf` gate for
   `dig` in `hintNow`.
3. **Hints stand right of Work.** Alternative: beside the hand's cards. Evidence: it is the only empty room on the page
   at every size for a 4 to 6 block course (tested), while the hand's spare width runs out with 10 cards at 1024.
   Overrule: `hintRoom`.
4. **The peek line names the right-click only.** Alternative: "Right-click or hold it…". Evidence: it uses L118's own
   words and stays short. Overrule: `PEEK_LINE`.

`tests`: `test/fight.test.tsx` "is said as a whole sentence on every block that refuses a card" (A1-refusal-stop);
"holds one kind of mark to a group with Names on…" (one mark per group, Sledge and the Fold); "leaves the cards laid
where they are when a peek or a drawer opens" (L143); "captions the line alone…" (screen.dress); `test/hints.test.tsx`.

## Done

- **LN158, plates.** `heroPlate` and `foePlate` set `PlateModel.tip`. The text comes from one place
  (`table.tsx heroSaid`, `foeSaid`), which the figure hovers use too. A foe's plate now names its move and lists its
  moves in order, lit or in the dark. Every control on the fight page already anchored a tooltip.
- **Ask A1-refusal-stop: answered.** `turn.tsx wholeSentence` turns each refusal into a whole sentence where a turn reads
  it, so the block's tooltip shows the full sentence. `fight.tsx refuser` does the same for the refusal's line. The
  regression test is red without the fix.
- **Hints** (`hints.tsx`). There are three: "Drag cards onto blocks.", "Then press Work." and "Dig with a Pick." (the
  last names the card in hand that can dig). They show only in the run's first fight. The first two show on its first
  turn, and the dig hint shows once a card can dig on its own. Each goes away by the step that does what it says
  (`hintsAfter`). A hint stands on the empty ground right of Work, with an arrow pointing left. It is not a control,
  takes no pointer, and fades in with Wren's parts (`arrivedStyle`). The first wording ("Drag a card from your hand onto
  a block.") broke the shell's rule that a fight at rest shows no block of five words (L74). The frames failed it at
  1024, 1280 and 1440, so every hint is now under five words.
- **Peek.** Hand cards and laid cards are wrapped in `Peekable`; hand cards open their peek above (`side="above"`).
  `faceOf` adds `PEEK_LINE` ("Right-click it to see it raised.") to every card that has a next tier, using
  `CardFaceView.upgrade`, the same field `nextFace` reads. A thing built on the course has no peek line. L143 test: with
  two cards laid, opening a peek on a hand card or a laid card, the deck drawer or the statistics drawer leaves the row
  and the legal actions unchanged.
- **Event screen.** `openingOf` titles any new fight whose stage opens on a line with the case's name. It reads the
  observation, so the `piece` fixture works the same way as the pack will.
- **Foe hover**: shows the moves in order, lit or dark. This was already the case and is now tested on the plate.
- **Gate fault `screen.dress`.** The stage line's caption holds only the line; the speaker sits on a tab above it,
  counted as words at rest. The King's caption now reads 12 words and covers nothing (one-frame gfx run on
  `encounter-delve_fight_20` at all five sizes).
- **Gate fault `screen.clipping` (`names-faces`).** With Names on, `byMark` now cuts before every mark, so a run of the
  same mark can wrap. Sledge went from 55 px past its box to 0, and Raise the Fold from 37 px to 0.67. What remains is
  the shell's fit (see Open).
- **Tests in `rendered.test.tsx` broken by other units:** both are mended. The ending's "way back to the title" broke on
  the pages unit's ending: the test now goes on past the pictures first. The laid card's window broke on the `Peekable`
  wrapper: the test now finds the card's box by its inks.

## Open

1. `screen.clipping` still fails at 2560x1440. Burst the Vein and Read the Grain on `names-faces`, and Drystone Wall on
   the gate's Names-on fight, each stand 1.33 px past their box. That is 0.83 CSS px, which the shell's Card fit passes
   (it compares integer scroll sizes) and the check reads ×1.6. Filed **G2-fit-subpixel** (harness, `Card.tsx`).
