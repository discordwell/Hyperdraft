# G2 r1 p0, unit run: the seams, the plan on every act, the Route

Lane: graphics. Notes: `run/notes/G2-r1p0-unit-3-run.md`. Nothing is committed. Paths are from the lane's root.

## Done

**`yard/games/beast/client/seam.ts`** (the bodies of the architect's stubs).

- `seamOf` walks a step's log, blocks included, for `actEnded` and `actStarted`. It gives the closing's pictures, then the
  opening's, as `ScenePicture`s. Lines are named as a row's scene names them (`views.tsx` `scenePictures`). It returns
  null for a step that ends no act, and for a seam with no picture.
- `seamAt(o, g = gameAt(o))` reads the act before's `closing` and this act's `opening` with core's `panelsOf`, on the
  run's flags and kit. It returns null in the first act and from the act's day 2 on.

**The plan on any act** (`yard/games/beast/client/grid.tsx`, `yard/games/beast/client/behind.ts`).

- `planOf`, `stopSays` and `eitherSays` read the game through `gameAt(o)` by default. `planOf` records the game it read a
  plan with, so `SitePlan` draws the sheet from the same game without `views.tsx` passing it. `SitePlan` also takes an
  optional `game` prop.
- The sheet's title block reads the act's place and "SHEET n OF 3" from that game. The fixed `PLACES` list is gone. The
  sheet's `<img>` carries `data-plan-sheet` = `ART.plan(act)` (`map/act3`).
- `GATE_ACT = 3`. Act 3's last stop is drawn with the `gate` glyph (`mapGlyphs(g, act)`). The sheet draws the gate's page
  pinned beside the gate's room, with `SCP-3125` where its name should be (`gateNumber`: a slot of the last fight with no
  flag, named `SCP-<n>`). The `<img>` carries `data-gate-page`.
- The gate holds one mark for each thing that waits there (story 6.2), as a queue. `queueOf` fits the marks to the grid
  and counts the rest as `+k`. `data-mark-n` stays on the whole mark, as `screen.map-shows-ahead` reads it.
- `behindOf` reads every flag the run holds for the last fight's slots, so Acts 1 and 2's hard rooms wait at the gate.
  `behindCount` adds the earlier acts' hard rooms walked past (`earlier`). In Act 1 nothing changes, because `earlier` is
  0. A room walked past says where its thing waits. Behind the boss of an act before the last, it says "the boss". At
  the run's last fight or a later act's fight, it gives the fight's name: "Walked past. It waits at the Front Gate."
- The block's cell names come from the game too (`cellTip(c, g)`, `BlockCard` `game`).

**The bar** (`yard/games/beast/client/dress.tsx`).

- `route(o, g = gameAt(o))` draws a part for each act of the run's game.
- `placeOf(act, g)` and the chapter name the act's place from `gameAt(o)`.

## Tests

- `yard/games/beast/client/test/seam.test.tsx` (new, 6 tests):
  - `seamOf` on a hand-made log.
  - `seamAt` on a hand-made second act, with flags.
  - `seamOf` of the fixture's step that ends Act 1 equals `seamAt` of the state it leaves (159 greedy steps).
  - A tripwire that fails while the fixture's builders throw.
- `yard/games/beast/client/test/ahead.test.tsx` (6 new tests):
  - Map-shows-ahead and harder-way on each of the fixture's three acts.
  - The sheet's place and "SHEET n OF 3", and its art key.
  - Act 3's gate glyph and page.
  - The gate's marks equal the hard rooms walked past (0, 1 and 4), and they equal the bar's count.
  - `queueOf`.
  - A hard room walked past in Act 1 or Act 3 waits at the Front Gate.
- `yard/games/beast/client/test/dress.test.tsx` (1 new test): the Route's three parts on each act, and the chapter's
  place.
- Results:
  - The three files pass 41 of 41. `tsc` is clean on the client, and on its tests for these files.
  - Two of the new tests fail without their fix: the gate's queue under the old `waits` read, and the Route on the
    pack's acts. Each was then restored.
  - The client suite less `sweep-sample` passes 351 of 356. The 5 failures are in other units' files mid-work:
    `facts.test` moments and `screens.test` G2 frames (unit frames), and `look.test` `data-crowd` (unit look).

## For the integrator

- `yard/games/beast/client/fight.tsx` lines 171 and 173 (unit fight) still call `behindCount(game, …)` and
  `moreAhead(game, …)` with the pack. `facts.tsx` states `left-behind` from `behindCount(gameAt(o), o)`. On fights of
  Acts 2 and 3 the fight bar's count can then differ from the facts, which `screen.truth` reads. The mend is
  `gameAt(props.o)` in both calls.
- `shape.tsx` is unchanged. No ask was filed: nothing in my paths waits on another lane.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The gate's page shows SCP-3125 from the start of Act 3 | A blank page until Ruth reads it at row 10 | Story 6.1's key: "the page pinned there has a number where its name should be"; the plan shows what is ahead | In `SitePlan`, pass `number: null` while `o.run.day` is 10 or less |
| The page is pinned only at the gate | A boss's page by every stair (story 6.1) | The architect's contract names the gate alone; Acts 1 and 2's plan screens are unchanged | Drop the `GATE_ACT` guard on `gate` in `SitePlan` |
| One queued mark per thing at the gate, with a `+k` count when they do not fit | One mark with the count (as built at T7) | Story 6.2: "The yard's plan draws the queue at the gate, one mark for each" | `RoomMark` |
| A thing walked past in Act 3 says "It waits at the Front Gate" | "It waits at the boss" | The gate is drawn as the gate, not the stair | `behindOf` `where` |
| The gate's act is the constant 3 | The run's last act | On the pack the last act is Act 1, whose last stop is the stair | `GATE_ACT` |
| `planOf` records the game it read a plan with (a WeakMap), so `SitePlan` needs no new prop from `views.tsx` | Asking unit rooms to pass `game` | `views.tsx` is another unit's path; its `Plan` passes `layer.map` straight through | Pass `game={gameAt(o)}` from `views.tsx` `Plan` and drop `PLAN_GAME` |

## Open

- The fight bar's count on Acts 2 and 3 uses the pack (`fight.tsx`, unit fight), above.
- No captions over the fixture's fights in Acts 2 and 3. `dress.tsx` `FIGHT_LINES` reads the pack's Act 1 pieces. The
  later acts' ways in, the gate's exchange among them, wait on A4's content or a later round.
