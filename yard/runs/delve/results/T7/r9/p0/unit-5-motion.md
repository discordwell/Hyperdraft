# T7 r9 p0: unit-5-motion

Stage T7 (the slice) of `delve`, round 9, the unit "motion" of the architect's plan. Lane: graphics, at
`yard-trunk-lanes/words` (branch `yard/delve/T7`). Paths are from the lane's `yard/` folder. Nothing is committed.
My paths were `games/delve/client/beats.tsx` and `games/delve/client/test/beats.test.tsx`. I touched no other file.

## What was done

- **`beside` (ask T4-beside).** After its Work, a thing that moves beside the course now has a `card` beat from
  `block:<at>` to `ZONE.beside`. The course's `beside` event names no card and no block: `port.ts emitAbout` does not
  pass its About to `emitMech` (LN38 put that on A1). So the beat reads them off the Work. The Work builds its row left
  to right and then moves the things it built in that order. So the k-th `beside` of a Work is the k-th card of the
  row as laid that `standing.ts goesBeside` sends beside the course, under the run's tuning. This calls the module's
  own function and copies none of its rules.
- **Fires at -1 (ask T4-beside).** A thing beside the course fires first in each Work. Each one has its own `fired`
  cue and its own hold, before the fire on the course's first block. That order is the Work's own, and the test now
  holds it. What changed: a thing beside the course stands on no block that Wren could walk from. So when it strikes
  one foe, the strike is a throw from where she stands. Before, it was a walk-in pick blow (`raise`).
- **`loosed` (ask T5-loosed-beat).** Struck Lode's ore shaken loose now holds for 240 ms, as long as a dig shows its
  ore. The hold falls inside Struck Lode's fire: `view.fired` still points at that fire, so its block stays lit. The
  `rang` right after a `loosed` adds no hold. That ring is the same ore falling (`COURSE_EVENTS.rang`), and Struck
  Lode fires in every Work, so each Work stays as brisk as before.
- **Removed (LN49).** `HOLD.lastFall` and `lastFall` are gone, because the shell's cut now waits for every falling
  figure. A fall is only the shell's `defeat` beat.
- **Kept.**
  - The OFF hold rule of LN39 (1): at OFF a fire that strikes holds 0.
  - Every r7 beat: wind-up on the fire's cue, a snap as a bite back, throw, sweep, the Pail's throw, stamps, the
    dig's `contact` pose, a boss's fall weight.
  - The dig still shows Wren's `contact` pose. The voxel finals build one (`char.player.contact`). For a blow, the
    shell's director takes the contact pose by itself wherever a figure's stage poses include it, so no beat names it.
- **Tests** (`test/beats.test.tsx`, 18 tests):
  - The r7 tests laid the old starter's Cairn. They now run on LN109's starter, with the same meaning: Brace and Pick
    for the wind-up, the blow and the snap; a Drystone Wall and a Pick for "a card that stands does not fly".
  - New: on the starter plus Struck Lode (seed 1, Wolves at the Fold), Work 1 lays a Lampstone, Struck Lode and a
    Pick. The course's moments come in this order: Lampstone fires on block 0, Lode on block 1, `loosed` (a hold),
    `rang` (nothing), Pick on block 2, `beside` (the Lampstone flies from block 0 to beside). Struck Lode never flies.
    In Work 2, the Lampstone fires from block -1 on its own hold before block 0, and then Struck Lode's `loosed` holds
    again. Nothing moves beside the course.
  - New: two things beside the course (a Lampstone and Temper, with a Pick between them) fly from their own blocks,
    in build order.
  - New: at OFF, every blow in both Works lands at or after its attack.
  - Changed: a fall holds nothing of its own (LN49). A thing beside the course throws at the front foe.
  - **Red without the fix:** with r7's `beats.tsx` put back, 4 of the 18 fail: the fall, the beside throw, the Work
    pair and the build order. With the fix, all 18 pass.
- **Typecheck:** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` report no error in my two files.
  The errors left are in other units' files: `art.tsx`, `glyphs.tsx` and `facts.tsx`.

The laid-out timeline of the two Works, at Light and at OFF, is in my scratch folder (`timeline.out`).

## For the integrator and the fight unit

- **The ore on the block (ask T5-loosed-beat).** A `hold` adds time and draws nothing. The shell has no beat that
  draws a number on a course block. So during the `loosed` hold, the page still shows only Struck Lode's block lit.
  To finish this ask, `course.tsx` (the fight unit's file) has to draw the ore shaken loose on the lit block. It can
  find that block from data it already has: the fire `turn.fires[view.fired - 1]` of the step's first page is Struck
  Lode's, and that card's `loose` op gives `n`. Answer the ask only once both parts are in.
- **The `beside` flight** flies a clone of the card drawn at `[data-card-uid][data-card-zone="block:<at>"]` to
  `[data-zone="beside"]`. If no card is drawn on the block, it waits for the card to appear in `beside`. Both elements
  are the fight unit's (`ZONE.beside` in `shape.tsx`).
- No change to `shape.tsx` was needed.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The ring after Struck Lode's ore holds nothing; the ore's moment is 240 ms | A 160 ms ring after the 240 ms ore | The course says the ring is that ore falling. Struck Lode fires every Work, and Works were already long (T7 r1 fixer: 4.3 s at the median) | `case "rang"` returns `HOLD.ring` always |
| A thing beside the course throws at its one foe | Wren walks in and swings her pick | It stands on no block she could walk from; the Pail's light is thrown the same way (T7 r6) | Drop `isBesideFire` from `thrown` in `wrensBlow` |
| Each `beside` event is matched to its card by the Work's build order and `goesBeside` | Ask gameplay for `about` on `beside` first, and draw no flight until then | LN38 already asks A1 for `about`. Reading the module's own function copies no rule, and a real Work proves the match | When `about` lands, `movedBeside` can read it first |

## Asks

None filed. LN38 already places on A1 the event's `about` that would make `movedBeside` exact. The drawing of the
ore is the fight unit's, in the same stage (above).

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN111, with no new rows. Taken: LN39 (1)
(the OFF hold stays, and the OFF test holds blows after attacks), LN49 (`HOLD.lastFall` is gone), LN109 (the tests
run on its starter), LN5 and LN48 (figures stay alive at each motion level; the voxel contact pose is used where it
is built), LN87 (the Lampstone is seen going beside the course). The rest belong to other stages or units, each listed
with its reason in my result.

## Open

Nothing of my own.

## Left

- The ore drawn on Struck Lode's lit block (`course.tsx`, the fight unit's). Until it is drawn, ask T5-loosed-beat is
  half done.
- The whole-game loops, the gate and the lookers' play are the integrator's.
