# T7 r9 p0: unit-1-engine

The engine unit of the T7 architect's round 9 plan, in the graphics lane of `delve` (`yard-trunk-lanes/words`, branch
`yard/delve/T7`). Paths are from the lane's `yard/` folder. Nothing is committed; the integrator commits.

## What was done

`games/delve/client/turn.tsx` fills the fields round 9's contract (`shape.tsx`) added to `CourseTurn`:

- **`after.onFace`** (LN106): the uid of what stands on the last block in the forecast's `after` state, or null. The
  page reads the face's cover from the forecast's own Work. Today a Lampstone and Light the Room laid on the face both
  go beside the course after their Work (standing.ts `goesBeside`), and a Cairn keeps its block and covers the face.
- **`idle`**: an `alone` fire carries `right`, the course's `alone` event's n (ask T5-alone-line).
- **`beside`**: the course view's `beside`, in its order. Each entry has its card id, its name, its own number (only for
  a thing that grows; 0 otherwise, as the shape says), what it grows by, and its own fires at -1 (asks T4-beside,
  T5-beside-marks).
- **`scales`** (`scalesOf`, asks T4-drive-op, T4-road-ops, T5-fold-chip): the row's Work runs on a copy of the fight
  through the module's own port, as `forecast` runs it. Each count is read by standing.ts's own functions:
  - Drive Home: `fedCount` and `driveTimes` as it fires. Cairns built to its left this Work count; one to its right
    does not.
  - Raise the Fold: `fedCount` and `foldSteps` on the course as the Work leaves it.
  - Temper: the worked edges it reads by `isWorked` (every one from beside the course, those to its right from its
    block), and `temperTiers` with `set` true in the Work it is laid.
  - `counts`: the only Fold or Temper of a Work counts; with two, the one that rings. work.ts rings only the Fold the
    walls mend by (LN111), so two Folds read exactly. A Temper set this Work always rings, so two Tempers may both read
    as counted (ask **T7-temper-counts**, filed to gameplay).

`games/delve/client/engine.tsx` needed no code change. It compiles against the new ops, `marks` still names each card
a Work fires before the fight's end (LN25), and `opening` stays. One comment names the pack's first fight, Wolves at the
Door.

`games/delve/client/slice.tsx` needed no code change. Its comments name the pack's second act, the King's Stair.

`games/delve/client/test/engine.test.tsx`: the whole-run test now asserts a new run deals LN109's starter (kinds.ts
`STARTER`, Rubble aside on Hard) before its keys replay to the same final state. A new block, "what the turn reads off
the forecast's Work (round 9)", holds six tests. Each one fails under its own mutation of `turn.tsx` (onFace always
null, Drive Home read at the end of the Work, `right` always 0, every Fold counted, Temper reading every edge).

## Verification

- `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/engine.test.tsx`: 20 of 20 pass (14
  before, 6 new).
- `node_modules/.bin/tsc -p games/delve/client` and `-p games/delve/client/test`: no error in `engine.tsx`, `turn.tsx`,
  `slice.tsx` or `test/engine.test.tsx`. The 117 and 138 errors left are in other units' files, which they are writing
  now.
- I did not run `pnpm gfx` or the gate. The integrator runs them.

## What I kept from r7, and why

- The engine's shape: the row in the client's state, lay and lift as undoable steps, one Work, the pack's own key for
  every other action. The mechanic's turn did not change, and the owner asked for no Undo while a card can be lifted
  (LN43).
- Every r7 reading in `turn.tsx` (spots, widths, fires, `unfired`, `counted`, the foes' lost and changed moves, the
  walls after, the snaps, `struck`). Each still reads the forecast's Work, and no rule it reads changed.
- `slice.tsx` whole: the pick, the dug rows, the forge's raise, the opening and the heal all read the pack's events and
  the shell's step, and none of them changed.

## Asks

- **Filed:** T7-temper-counts, to gameplay (`games/delve/mechanics/course/work.ts`). The course should name the Temper
  whose lift the edges take, and the worked edges each Temper reads, so the client copies neither rule.
- **Closed by this unit's data, answered by the integrator:** LN106's data. The data under T5-alone-line, T4-beside,
  T5-beside-marks, T4-drive-op, T4-road-ops and T5-fold-chip is in place. The fight unit draws it, and those asks close
  with its drawing.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The Fold's walls and step are read as the Work leaves the course | Read them as the Fold fires | A Fold laid left of two walls built in the same Work reads 0 walls at its own fire, while the last wall mends by a step of 1 | Move the `foldMend` case of `scalesOf` into its `fired` hook |
| A Fold or Temper counts when it is the only one, or when it rings | Copy the module's rule (the larger, then the left), or run a Work without it and compare | work.ts rings only the Fold it counts, ties included (LN111). A Work run without one of two equal Folds changes nothing, so a comparison marks neither | Gameplay names the counted Temper (T7-temper-counts), and `scalesOf` reads that |
| Temper's count is `isWorked` over the edges it reaches, read in the client | Wait for an export from the module | `isWorked` is the module's own. The reach is the course's "nothing points left". The ask asks for the count with the choice | Gameplay exports a Temper count, and `scalesOf` calls it |
| `Beside.n` is 0 for a thing that grows by nothing | Pass the view's number through, which for Temper is its last lift | The shape says 0. Temper's tiers this Work are in `scales` | Pass `b.n` in `besideOf` |

## Open

- Two Tempers may both read as counted in `Scale.counts` until gameplay names the counted one (T7-temper-counts).

## Left

- The fight unit draws `onFace`, `alone`'s `right`, `beside` and `scales`, and the frames unit gives `VALUE.besideN`
  and `VALUE.scale` in `truth`.
- The integrator's steps: the whole client suite, `pnpm gfx`, `pnpm gfx:input`, the screens, the cold read, the gate.
