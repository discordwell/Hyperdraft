# T7 r10 p0: unit-6-dress

The dress unit of the architect's plan (`run/results/T7/r10/p0/architect.md`, "dress"). Lane: graphics, uncommitted.
Paths, from the lane's `yard/` folder: `games/beast/client/dress.tsx`, `games/beast/client/cover.tsx`,
`games/beast/client/test/dress.test.tsx`. Nothing else was written but this report and my notes
(`run/notes/T7-r10p0-unit-6-dress.md`).

## What was done

Round 1's three files (the tag beast-v0.5, `d6710594b`) are ported to the cage. None of them read the pen, so the
dress is round 1's as it was, with four changes.

- **`DRESS`** (`dress.tsx`) is kept whole: the player window, the bar (the host's face, the eye, the thumb, the bell
  counting `inCells`), the act as the video's chapter, the Route line, the captions, the timeline in chapters, his
  channel's mark, the darkened foot, the play disc in the end-turn control and the like-and-subscribe joke by it in his
  chalk. The dated comments on the owner's examples LN17 and LN18 are kept as written.
- **One disc, `DiscFace`.** It moved here from round 1's `pen.tsx`, as the shape asks. Round 1 drew the disc twice: the
  dress's `PlayDisc` (the packet's `play_disc`: slate-blue steel, rivets, his chalk triangle with its grain) inside END
  TURN, and a second copy in the buttons' teal on the cover. `DiscFace` is now the packet's drawing alone.
  `DRESS.endTurn` is `<DiscFace size={DISC} />`, and the cover and the cage's `Ends` draw the same face.
- **LN230: a tooltip on each count of the bar** (`DressItem.tip`, `DRESS_TIPS`). Round 1's counts carried none.
  - Watching: "People watching your video. More tune in for each thing you shut in a cell."
  - Likes: "Likes on your video. More come in for each thing you shut in a cell."
  - Subscribed: "Everything you've shut in a cell this run. They're all subscribed now."

  Each says what raises the count, and each is true of the numbers (`watching`, `likes` and `inCells`).
- **The cover reaches the credits.** The shell's title page has drawn CREDITS for a game with credits since
  `cce8a0d78`, which came after round 1. Round 1's cover is drawn in the title's place and had no such control, so a
  player on the cover could reach the credits only through the settings. The cover now draws CREDITS with the shell's
  `CREDITS_TIP` (B5.26-licence, B5.4-tip-every-control). `page.credits-shown` reads the shell's own title and would
  not have caught this.
- **On the cage.** The timeline's `held` (the part loaded ahead) is now what the open cage holds: the things that ran in
  whose door is not shut yet. The fight unit passes the number. The cover's 3D `Broadcast` (LN367) is kept over the
  painted hall, which stands for a browser without WebGL.
- **`Said`** is now the shell's own type (`ui/Caption.tsx`), re-exported, instead of a copy of it.

Kept as round 1 had them: the window and its corners, the chapter's narrow rule, the twelve-word captions and their
cuts, the way in and out of each room, the counts that climb as he cages (37 watchers and 3 likes a head), the joke's
two words, and every regression test round 1 wrote. Two tests were dropped: the plan sheet's assertions, which test the
pages unit's `grid.tsx`, and the pen's fields in the test's observation.

## Tests

`node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/dress.test.tsx`: 25 tests.

- The 20 dress tests pass on their own.
- The 5 cover tests load the whole client (`index.tsx`) when they run, so a half-written file of another unit fails
  only them.
- New tests:
  - each count of the bar carries its tooltip, in whole sentences (LN230; fails on round 1's dress);
  - the cover reaches the credits for a game with credits, and draws no CREDITS control for a game with none (the
    regression above; fails on round 1's cover);
  - the dress's end-turn drawing is the one `DiscFace`;
  - the timeline never loads ahead past the whole;
  - every control of the cover anchors a tooltip at every size of the grid;
  - a saved run is taken up from the disc, with NEW RUN as a plain button (round 1's regression, now tested);
  - the channel mark and the darkened foot are pictures with no words and nothing to press.

`tsc -p games/beast/client` and `tsc -p games/beast/client/test` give no error in my three files.

## Verification

- With the whole client loaded (every unit's files on disk at 18:55), all 25 tests pass.
- Both regression tests fail without their fix. With the tooltips taken off the bar's counts, the tooltip test fails
  and so does the subscribed count's. With CREDITS taken off the cover, the three cover tests that read its controls
  fail. Each file was put back as it was after the run.
- The shell's colour lint (`packages/shell/test/theme.test.ts`) passes: no colour is written outside a skin file.
- Not run: `pnpm gfx`, `pnpm gfx:input` and the gate, which are the integrator's. The cover's column is one button
  taller with a saved run (CONTINUE, then NEW RUN, SETTINGS and CREDITS), and `screen.clipping` on the integrator's
  build is what reads it.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The cover's play disc is the packet's slate steel disc, the same face as END TURN's | Keep round 1's teal copy on the cover | Packet section 3: the play control is "a play triangle in his pink chalk, with the chalk's grain, on a disc of the Site's slate-blue steel", and the cover's disc is the same control (packet section 2, "The cover"). The architect's shape names one `DiscFace` for both | Give `Cover` a disc drawn in `var(--btn)` |
| CREDITS stands under SETTINGS in the cover's column | Leave the credits to the settings drawer alone | The shell's title draws it, and B5.26-licence asks that the game credit its sources | Remove the `credited &&` button from `cover.tsx` |
| The bar's tooltips speak to the player as "you" and name no one (not Ruth) | Name Ruth as the first like, as the packet does | WORDS.md 3: no name before the game has shown who it is, and the bar is on the first fight, before Ruth is met at row 3 | Edit `DRESS_TIPS` |

## Asks

No ask is filed, and no ask names this unit. The shape is unchanged.

## Late notes

Read at the start, at each append to my notes, and before finishing: 115 rows each time, LN6 to LN383. Taken by this
unit: LN17, LN18, LN24, LN25, LN26, LN27, LN19 (its captions), LN230 (the bar's tooltips), LN367 (the cover on the 3D
`Broadcast`), LN192 (the look kept), LN193 and LN200 (no new flat picture). The other rows are other units' or other
stages'. The result lists each row.

## Done and open

Done:

- `DRESS`, `DiscFace` and `Cover` are ported to the cage, with their tests.
- The bar's counts carry tooltips (LN230).
- The cover reaches the credits.

Open:

- An existing problem, not this round's: the manifest's hook, which the cover draws, says "the Beast of YouTube". It
  names a real site, which LN24 and B5.26-send-up rule out. The hook is in `games/beast/game.json`, the integrator's file,
  and has stood since round 1.

Left:

- The drawing and input loops, the screens and the gate are the integrator's.
- For the integrator: `dress.tsx` reads `BAR_H` from `table.tsx` (as round 1's did, and as the template's views do),
  which the shape's export table does not name. It is there and typechecks at 18:55.
