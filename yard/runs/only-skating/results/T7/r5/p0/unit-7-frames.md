# T7 r5 p0: unit-7-frames (frames)

Stage T7 (the slice) of `only-skating`, round 5, shape `build`, 2026-12-20. Unit "frames" of
`run/results/T7/r5/p0/architect.md`. Lane: graphics. My changes are uncommitted. Paths are from the lane's root.

## What I did

**The frames** (`yard/games/only-skating/client/facts.tsx`). Every frame the last round scripted is kept. New:

- `compose:offer` is the Act 1 Rest's offer (`rest-offer`): two blessings and Walk on beside the Rest's own choices.
  The script now misses the moment unless the offer shows as many blessings as the pack's `shown`.
- The Last Park, entered on the park's case (`a4_park`), since core deals no fourth act (ask `T2-fourth-act`):
  - `last` (`compose:last`). Scuff holds eight blessings, two of each god, and still owes the last one, so its
    Bailiff stands with Velvet and the two rails' Bailiffs: four foes. The line is built to the 8x4 in one turn,
    one planted hand at a time, with the turn's Energy given back each time. The game's own tests plant lines the same
    way (`test/velvet.test.ts`). Then Skate with her is listed beside the landings.
  - `last-skate`: the skate held as it goes.
  - `ending-secret`: the skate taken. The run ends won.
  - `last-velvet`: the 8x4 landed on Velvet. She stops at her floor of 1.
  - `last-receiver`: Velvet hit again at 1. The Receiver stands up out of her.
- `reward-peek`: a card of the cold open's reward with its upgrades open (LN528). A `peek:<frame id>` tag opens it
  through the pages unit's `peeks` store. Placing any other frame closes it, so no frame carries another frame's peek.
- The blessings planted for a moment fill the run bar's places act by act (`perAct`), as a run fills them.
  `blessingOf` is now read from `mechanics/debt/blessings.ts`, not from `offer.tsx`.

The frames are 147. None is missed, and the script runs in about half a second.

**The facts.** `truth` also gives `left-behind`, the run bar's count of what the route left behind
(`grid.tsx` `BehindItem`). Every other field a page marks was already given. I checked this on the desk and on a
phone. The budgets are unchanged (see decision 5).

**The tests** (`client/test/facts.test.tsx`). Added:

- every save draws on a phone at every size of `PHONE_GRID`;
- every `data-value-of` is in `truth`, on the desk and on a phone;
- the opening stash offers as many parts as the pack draws (LN545);
- the offer at a Rest shows every blessing and Walk on as controls;
- the Last Park's frames hold their states;
- the peek frame draws the panel, and the plain reward frame drawn after it does not;
- each composed fight stands on its place's plate: Act 1's on the Holy Stair, the park's frames in the Last Park.
  The park's case id `a4_park` is not its page key `a4-park`. `table.tsx` `placeIn` handles this today, and the test
  keeps it handled.

My six test files run 26 of 26 green. The client, its tests and `art/` typecheck clean. The sibling suites that read
my frames (`seen`, `looked`, `looked-r2`, `hand`, `peek`) run 77 green and 1 skipped.

**The screens tool** (`yard/games/only-skating/art/screens.ts`).

- It writes to the style the manifest names (`vigil`).
- It opens Chromium in the browser slot with software GL (`SOFTWARE`, from `yard/loops/picture-diff.ts`), so the
  Theatre draws the same on every machine.
- It takes each mask from the Theatre's own silhouettes. A mask page patches WebGL2 so that the figures' pass blends
  to white times one less the fragment's alpha, and the canvas is photographed alone. A bare shot, with the canvas
  hidden on pure green, then cuts every pixel the page draws over a figure (rings, chips, buttons), as beast's tool does.
- The 2D fallback's picture masks stay for a shot whose 3D stage did not draw. Such a shot is named as a problem.

On a proof build in my scratch folder, the probe-box masks missed the 3D figures: the weakest outline was 2.7, and
the foes' masks sat beside them. The silhouettes fit exactly: the weakest outline is now 13.4. Intro and row scenes
photograph as before. I took no final shots. They are the integrator's, on their build.

**References.** I ran `record.ts --carry-scenes --into docs/yard/only-skating/style/references.json`. It changed
nothing: the scenes were already carried.

## What the proof shots show (for the integrator and the units named)

1. On the Last Park's frames the run bar says "ACT 3 THE DEEP END". The bar reads `run.act`, and the park is fought as
   Act 3's (pages unit's `bar.tsx`).
2. `last` at 1024 x 768: "Skate with her" stands over the first rails' Bailiff, and Velvet's landing ring sits on her
   body (fight unit's layout; `screen.covered` and `screen.clipping`).
3. `art.screens` on the proof:
   - `fight-line` holds 3.79 hues against a floor of 3.83;
   - `last` has a figure band of 15.5% against a line of 12.1% at 1024 wide;
   - `last` at 1440 x 900 has 6.5% strong colour against 6.9%.
   These are the look's.
4. My estimate of words at rest:
   - the opening stash: 95 against a budget of 64;
   - the map with the offer open: 72 against 48;
   - a Rest: 63 against 68.
   The offer's "It wakes when the debt is paid." under each blessing is most of the gap. This check is advisory.
5. `shape.tsx` `placeOfFight` takes a page key, but a case id is what a caller holds. A one-line guard there,
   `caseId.replace(/_/g, "-") === PARK`, would make `table.tsx`'s workaround unneeded.

## Carried and dropped

- **Carried:** every frame and moment of T4 r4's facts, the walked run, the budgets, the screens tool's jobs,
  record, stale-file removal and art check.
- **Dropped:** the `hot-rose` folder name in the tool's words; the 2D picture masks for a stage the Theatre draws.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | `compose:last` is the 8x4 with Skate with her listed and Velvet at 60. Velvet at 1 is its own frame (`last-velvet`) | Velvet at 1 composed, as LN621 reads | The pack has no variants, so the session arm alone; `payload.ts` `skateFor` lists the skate only while she stands above 1 (LN649) | Move `composeTag("last")` to `last-velvet` in `facts.tsx` |
| 2 | The 8x4 is built in one turn from planted hands, with the Energy given back each hand | Ridden over turns, with decay and doubling Bailiffs | `test/velvet.test.ts` plants lines; one turn needs no health or decay plan | The park moment in `facts.tsx` |
| 3 | `compose:offer` is Act 1's Rest, not the pump room's | The pump room's Rest | No Act 4 map is dealt (ask `T2-fourth-act`); it cannot be planted through the engine | Move the tag once core deals Act 4 |
| 4 | Theatre masks are the Theatre's own silhouettes | Fallback pictures in the stage's probe boxes, as the plan said | On the proof the box masks missed every 3D figure; the weakest outline rose from 2.7 to 13.4 | `compose` in `art/screens.ts` |
| 5 | Budgets kept | Raised to the measure plus a tenth (r1's way) | The heavy pages are the offer's lines; a budget is what the page should hold; the check is advisory | `facts.tsx` `budgets` |

## Late notes

The file had 239 rows, LN257 to LN669, at my start and at my last read. None was added while I worked. Each is in the
result: 14 taken, the rest not mine.

## Open

1. Velvet's frames show Act 3's place on the run bar (pages unit; see above).
2. "Skate with her" covers a Bailiff on `last` at 1024 x 768 (fight unit).
3. `art.screens` faults on the proof shots (the look's band).
4. `ending-secret` draws the plain won ending, with no ending pictures (ask `T7-act3-ending`).
5. No frame of a card picked up with its targets ringed. No card of the pool takes a foe; the aim moment stays and
   frames one if a card does.
6. The pump room's Rest is not framed (ask `T2-fourth-act`).
7. Words at rest are over budget on the stash and the map with the offer (advisory).

## Left

- The final composed screens and scenes: `node games/only-skating/art/screens.ts` on the integrator's build, into
  `art-runs/yard-only-skating/final/vigil/screens/` and `scenes/`.
- The gate and the lookers' play.
