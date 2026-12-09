# T7 r1 p0: unit-6-frames

The frames unit of the T7 architect's plan. Lane: graphics (`yard-trunk-lanes/graphics`). Paths are from the lane's
`yard/` folder. My two files are uncommitted:

- `games/delve/client/facts.tsx`: `facts`, `frames`, and `script(variant)`. `script` returns the frames and every
  moment the script missed, with the reason.
- `games/delve/client/test/facts.test.tsx`: 17 tests.

## What was done

- **`facts`**:
  - `budgets` for the other pages: title 24, newRun 30, run 24, reward 30, ending 20. The game has no rest and no
    service page.
  - `truth` gives every value field:
    - health, max health, gold, deck size, and ore for each seam metal (0 when none);
    - on a fight: Guard, the draw and discard piles, and each foe's health, max health and Guard;
    - the seam, each wall's health and each spike's number;
    - each block's fire tier (its last fire) and fire count, from `turn.fires`;
    - the health and Guard that Wren and each foe have left after the Work, from `turn.after`;
    - each told arrival's health under `toldFigure(k)`, with k counted from 0, as `table.tsx` draws them.
  - `reach` is `["hand"]`. `pending` is always null.
  - `staging`: Wren acts on the foes standing, named as the screen names them. `by` is empty.
- **`frames.scripted`**: 49 frames, about 150 ms to build, 139 KB of JSON. Every step goes through `engine.step` by
  its own key. All frames run on the run seed of synthesis 9.1 (1000290).

  | Frames | What they show |
  |---|---|
  | `title`, `title-settings`, `new-run` | the shell's pages |
  | `fight`, `intro`, `fight-aim`, `fight-deck` | The opening: Wolves at the Fold, with the wolf behind the front unread. Then the intro over it (`intro`), the Mattock picked up (`aim:<uid>`, which `place` sends as the slice's `aim`), and the deck drawer. |
  | `fight-hard` | Hard: the first hand that holds Rubble |
  | `fell-row` (`compose:fell`) | every block laid: Cairn, Drystone Wall, Drive Home, and a Pick on the face, with the forecast |
  | `fell-told`, `fell-lit`, `fell-broken` | an arrival told and waiting; the Lampstone beside the course with the dark lit (a wolf shied); the drystone wall broken, and the told wolf in, shied and hesitating |
  | `reward`, `reward-raised`, `run` (`compose:run`) | the reward with the forge for the ore dug; a raise taken with the card choice still open; a card taken with the ore kept, which opens the run layer with the forge on it |
  | `example-1`, `example-2-start`, `example-2`, `example-reward` | synthesis 9.1, turn by turn, as written |
  | `fell-rime` | the Risen Stone's Frost Grind freezes a block |
  | `tor` | synthesis 9.2's deck (the starter and Temper) at the Great Tor, turn 1 |
  | `tor-flat`, `tor-stood` | Temper and Raise the Fold standing; the Fold knocked flat, then standing again |
  | `salt-row` (`compose:salt`), `hall-row` (`compose:hall-6`) | each place's first turn with a row laid |
  | `hall-8` (`compose:hall-8`), `hall-8-row` | the Hall widened by Set a Prop to the course's cap, with a hand at the hand's cap (8 blocks, 10 cards), first bare and then laid full |
  | `ending-lost`, `ending-won` | the run's two endings |
  | `encounter-<id>` ×20 | every fight's first turn, tagged `case:<id>`, `act:<n>` and `staging` |

  - Every fight frame carries `page:fight`, `case:<id>` and `act:<n>`. The other pages carry `page:run`,
    `page:reward` and `page:ending`.
  - The resize sweep drags the first frame of each page kind, so I put `fight` before `intro` and `reward` before
    `example-reward`.
- **Tests** (`node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/facts.test.tsx`): 17 of 17
  pass. They cover:
  - No moment is missed, under both variants.
  - Every frame id is used once.
  - Every case of the pack has a first-turn frame with its act and the staging tag.
  - Each `COMPOSED` name is on exactly one frame. One intro frame.
  - The first frames of each page kind are the ones named above.
  - Every save loads as the loop loads it: written as JSON and read back, it is observed the same, under its own
    variant, and has a legal action unless the run is over.
  - Each frame shows what its name says.
  - Synthesis 9.1's numbers: Drive Home fires once at bluesilver and the front wolf falls; turn 2 opens with the wall
    at 8; Drive Home fires twice and both wolves fall.
  - `truth` gives every field a fight's turn has, and what the run bar shows on the other pages.
  - No frame has a pending choice. Wren is staged on every first turn.
  - A frame's `aim` tag picks up its card.

  When I removed the spike field and the fire count from `truth`, two tests failed. `tsc -p games/delve/client` shows
  no error in my two files.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| A moment in a later fight starts from a new run that core's `startEncounter` puts into that fight, as the client template does. Three use core's `deck` override for examples. Every step after that goes through the engine by keys. | Play the run there by keys | Frames build in the page each time the loop asks. Playing to act 3 takes hundreds of Works, and the architect found that a greedy player loses fight 1 on some seeds. The script runs in about 150 ms. | Replace `enter` in `facts.tsx` with played runs |
| `ending-won` sets Aldous Stowe to 1 health, then lays one hit and presses Work. The engine's own step ends the run. | No won ending | The brief asks for an ending either way. The template changes a state the same way for moments the pack never reaches (`withEncounter`). | Drop the moment |
| The page budgets are title 24, newRun 30, run 24, reward 30, ending 20 | The template's (title 16, newRun 16) | The title page holds the title, the hook (16 words) and 3 controls: 22. The new-run page holds 3 + 2 + the shell's notice about recording (21) + 2 = 28. `screen.words-at-rest-other` has no number. `pnpm gfx` fails a page over its budget. | Change `facts.budgets` |
| Only synthesis 9.2's deck and fight are drawn, on turn 1 | Its five turns | 9.2 is the simulation's play under rules that have changed, so the module's hands differ. 9.1 is on the real module and is drawn turn by turn. | Add turns in the `the Great Tor` moment |
| Staging names no one standing by | Name the told arrivals as standing by | A told arrival has the same name as the foes it joins, so a reader could not tell them apart. No staging frame has one. | `by` in `facts.staging` |
| The flat wall drawn twice is Raise the Fold | A drystone wall that lies flat | T3-course-screen-r2 asked for a drystone wall flat and standing again. T5 r1 closed `wallFlat` on "leaves", so a drystone wall now breaks (`fell-broken`), and the spike that is a wall is the one that lies flat. | Fork `wallFlat` |

## Asks

- **shape.tsx** (a request to the integrator, as the architect's rule says): state in `toldFigure`'s comment that k is
  the arrival's index in `turn.noise.told`, from 0. `facts.tsx` and `table.tsx` both read it that way now.
- None to another lane.
- **T3-course-screen and T3-course-screen-r2** are not mine to answer: the architect gave them to the integrator,
  working from the screens unit's draft. These frames give the screens tool what it needs:
  - the four `compose:` fights, the Hall among them at 6 and at 8 blocks with 10 cards;
  - the two states of a wall that lies flat (`tor-flat`, `tor-stood`);
  - the shied foe losing its move (`fell-broken`);
  - each fight's first hand with its two built things (`encounter-*`).

## Open

- The frames have not been drawn in a browser. That is the integrator's `pnpm gfx`.
- `hall-8` holds 10 cards whose names come to 19 words. The fight's words at rest are capped at 30
  (`screen.words-at-rest-fight`). The fight unit's page has to fit this frame, foe names and Work included.
- The budgets above are mine. If a page the pages unit draws runs over one, the integrator changes the budget or the
  page.

## Left

- Recipe steps 5 to 9 and the gate: the integrator's.
- The other units' files. At my last run, `tsc` showed 57 errors in their in-progress files and none in mine.

## Late notes

Read at the start, at my notes' appends, and before finishing: LN1 to LN35, with no new rows.

- **Taken:**
  - **LN33**: the `intro` frame, tagged `INTRO_TAG`, over the run's first fight.
  - **LN31 (3)**: the frames open on Wolves at the Fold, the fight where the order of the row decides the turn
    (`fell-row`, `example-*`).
  - **LN34**: `facts.tsx` puts no string on screen. The budgets hold the pages' words.
- **Not mine** (another stage's or unit's): LN1 to LN4, LN6 to LN8, LN10 to LN30, LN32, LN35; LN5 (motion's), LN9
  (the look's and the packet's), and LN25 (the engine's `marks`).
