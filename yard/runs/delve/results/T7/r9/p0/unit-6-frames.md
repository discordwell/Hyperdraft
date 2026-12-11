# T7 r9 p0: unit-6-frames

The unit "frames" of the architect's plan, in the lane `yard-trunk-lanes/words`. Paths written:
`yard/games/delve/client/facts.tsx` and `yard/games/delve/client/test/facts.test.tsx`, both uncommitted. Closes ask
T5-frames-starter (the integrator answers it).

## What was done

- **The script reads LN109's starter.** A new run now opens on its real starter (three Picks, a Mattock, a Chisel,
  three Braces, the Drystone Wall and the Lampstone). A moment that needs a card the starter lacks enters its fight
  with a deck of its own, six cards or fewer, so the first hand deals every card of it. `script(...).missed` is empty
  under both variants (`as-decided`, `ring-and-a-half`); it was four moments missed and 15 frames lost.
- **Two seeds.**
  - `RUN_SEED` 1000292 is for new runs. Its first hand is the wall, the Lampstone, the Mattock, two Picks and a Brace.
  - `EXAMPLE_SEED` 1000290 is for entered fights and synthesis 9.1. On it the second wolf bites the wall for 8, as 9.1
    tells.
- **New frames:**

  | Frame | What it shows | Tag |
  |---|---|---|
  | `intro`, `intro-2`, `intro-3` | one frame for each `Intro.screens` entry, over the first fight, from `introScreens(INTRO)` | `intro`, `intro-screen:<n>` |
  | `beside` | Three Wolves, turn 3: the Lampstone, Temper and Light the Room beside the course, Light the Room at 2 (it was 1), three fires at -1 | |
  | `two-folds` | The Shell-Beast, turn 2: two Folds and two drystone walls standing, a Pick on the face; the Work counts one Fold | |
  | `moves` | Under the Floor, turn 2: the front Digger read with its next move marked, the one behind unread with its moves listed and none marked | |
  | `run-elite` | the run page in act 1, day 3, offering The Ice Cave beside two plain ways | `compose:run` |

- **Composed tags on the voxel places:**

  | Composed | Frame |
  |---|---|
  | `meadow` | `fell-row` |
  | `stair` | `salt-row` |
  | `old-country` | `hall-row` |
  | `old-country-8` | `hall-8-row` |
  | `run` | `run-elite` |

- **The full row on the new hand.**
  - Turn 1 is the wall, the Lampstone and two Picks, the last Pick on the face (`fell-row`).
  - The Lampstone lights the dark, the third wolf shies as it comes in, and the Lampstone goes beside the course
    (`fell-lit`).
  - The Mattock digs the seam out and the noise tells of an arrival, while a Brace keeps the wall up (`fell-told`,
    `fell-discard`).
  - The wall breaks. Then the told wolf comes in under the light and shies (`fell-broken`).
  - Then come `reward`, `reward-raised` and `run`, as in r7.
- **Spikes at the Great Tor** use a six-card deck (Temper, the Fold, two Picks, the Mattock, the Chisel), because the
  first hand now deals a counting spike first only where the deck holds what it counts. The Fold lies flat at turn 2
  and stands at the next Work.
- **`truth`** adds `VALUE.besideN(uid)` for each thing beside the course, from the course view, and `VALUE.scale(uid)`
  for each entry of `turn.scales`.

## Tests

`test/facts.test.tsx`: 21 of 21 pass. `tsc` shows no error in either file. The lane's other errors are in `art.tsx`,
`grid.tsx` and `look.test.tsx`, which other units are still writing.

- **Fail without the fix:**
  - "reach every moment they name" fails on the trunk's `facts.tsx`: 4 moments missed.
  - New: "open on a new run of the game's own starter". The opening must equal `engine.newRun` on `RUN_SEED`, with a deck
    that is the content's starter.
- **New:**
  - Each `FRAME` id is made once, and each `COMPOSED` name is tagged on one frame.
  - The intro has one frame for each screen, in order, each on the opening's save.
  - The first `page:run` frame is `run`.
  - Each new moment shows what its name says: the aim card is two blocks wide; the lit, told and broken states hold;
    three things are beside the course with three fires at -1 and Light the Room grown; two Folds stand with one
    counted; the moves are read and unread; the harder way stands beside a plain one.
  - `truth` gives every `besideN` and `scale` the turn holds, equal to the turn's numbers.
  - 9.1's turn 1 reads Drive Home's `hitStanding` count as 1 Cairn.
- **Kept:** every save loads from JSON, figures and statuses, no pending choice, staging, the aim's message, and 9.1's
  three turns (Drive Home once at bluesilver and the front wolf falls; the wall at 8; Drive Home twice and both wolves
  fall).

## What I kept, and why

- **Every r7 frame id.** Every r7 moment still exists, and other units' tests read the ids (`reward`, `fell-told`,
  `tor`, `run`, `salt-row`, `example-*`, `tor-*`, `hall-8*`, `fell-*`).
- **9.1's worked example.** It runs on its own deck: the Cairn, the wall, Drive Home, a Pick, the Mattock and Swing
  Through. Drive Home is the cairn road's first-morning card, and its count is what the page must now show.
- **`budgets`, `reach`, `figures`, `pending`, `staging` and `place`**, unchanged. Nothing this round moves a page's
  words at rest by evidence I have.

## For the integrator

- `test/rendered.test.tsx:1683` reads `compose:hall-8`. That tag is now `compose:old-country-8` on `hall-8-row`. The file
  belongs to the fight unit.
- **A requested change to `shape.tsx`:** a `Msg` that sets `Local.dug`, so `frames.place` can restore the rows dug.
  A save carries no local state, so `run` and `run-elite` draw no way taken (B5.27-run-page asks for it). The play
  spec does draw it.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Two seeds: 1000292 for new runs and 1000290 for entered fights | One seed | 1000290's opening has no Mattock for the aim. On 1000292 the second wolf in 9.1 howls instead of biting the wall for 8 | Set `RUN_SEED` to `EXAMPLE_SEED` and aim a Pick |
| `compose:run` is on `run-elite` | On `run`, the first run page | `run-elite` has every kind of way: plain ones, the harder one and the forge | Move the tag to `run` |
| The Lampstone is laid on turn 1, so `fell-lit` comes before `fell-told` | r7's order: told, then lit | The first hand deals the Lampstone first. Left in hand, it is discarded and comes back by chance | Lay it later from a deck of its own |
| `fell-broken` is the Work where the told wolf comes in and shies, after the wall broke one Work earlier | The Work where the wall breaks | On this starter the two happen on different Works. Plate tests want a foe that loses its move | Push the frame at the `broke` Work |
| `beside` comes after a second Work with nothing laid | A filled second Work | With a filled row, Three Wolves ends on turn 2 and Light the Room never reaches 2 | Use a fight with more health |

## Open

Nothing of this unit's.

## Left

- The `Msg` for `Local.dug` above, so a run page's frame shows the way taken.
- `rendered.test.tsx`'s `compose:hall-8`, which the fight unit or the integrator changes.
- The drawing loop, the input loop, the screens, the cold read and the gate, which are the integrator's.

## Late notes

Read at the start, at each append to my notes and before finishing: LN1 to LN111, with no new rows.

- **Taken:**
  - LN1, LN17: the recipe's frames step, through the harness's own parts.
  - LN21: the decisions above.
  - LN33, LN47, LN68: the intro's frames, one for each declared screen.
  - LN34: no string a player reads is in these files.
  - LN37 (1): `figures` stays.
  - LN48, LN49: the composed tags on the voxel places, read by the screens tool.
  - LN53, LN67: the `moves` frame.
  - LN87, LN108: the `beside` frame, where the two lights stand apart.
  - LN109: the frames read the new starter.
  - LN31 (3): the frames open on a real new run.
- **Not mine:** every other row is another unit's file or another stage's row. The reason for each is in the result.
