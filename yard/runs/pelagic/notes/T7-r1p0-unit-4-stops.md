# T7 r1 p0 unit-4-stops: notes

- Lane: `/graphics` lane of pelagic. My paths: `client/stops.tsx`, `client/gang.tsx`, `client/shop.tsx`,
  `client/test/removal-ends.test.tsx`, `client/test/gang.test.tsx`, `client/test/shop.test.tsx`,
  `client/test/stops.test.tsx` (client/ = yard/games/pelagic/client/).
- Late notes read at start: LN2001 to LN2091, 91 rows.
- 02:53 `client/gang.tsx` (GangStrip, GangDrawer, GANG_DRAWER kept: bar.tsx and views.tsx import it), `client/stops.tsx`
  (StopPage frame, stopLayout, Reward, Treasure, Rest with its practice, Unknown), `client/shop.tsx` (Shop, removalEnds,
  clean-out with `removal` and `back`) written; tsc clean on my files (19 errors left in siblings' template files).
- `test/gang.test.tsx` 7 green. Late notes re-read: 91 rows, none new.
- Next: stops.test.tsx, shop.test.tsx, removal-ends.test.tsx; report.
- 03:02 Found and fixed: the template's `removalEnds` left out the fall's button, listed at the cleaners while the
  deck's basics differ from its answer; the engine kept the visit open in 192 cases across 12 seeds where the page
  would have said "Ends your visit". `removalEnds(f, gold, deck, uid)` now asks the module's `heldAsAnswered` per card;
  regression in `test/removal-ends.test.tsx`.
- Tests: gang 7, stops 48, shop 8, removal-ends 2: 65 green. tsc: no error in my files on either client config.
  Other units' template files still fail tsc and 6 of their test files (facts.tsx truth); not mine.
- T7-snow-stop not filed: `wayOpen` refuses unbuilt ways (a tip), so a2-snow's "snow-eaters" way is never dealt.
- Late notes re-read 03:02: 91 rows, none new. Next: report, result.
- 03:06 Report written: run/results/T7/r1/p0/unit-4-stops.md. Final late-notes read: 91 rows. Tests 65 green.
