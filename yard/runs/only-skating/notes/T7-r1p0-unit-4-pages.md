# T7 r1 p0: unit-4-pages (pages)

- Started. Read worker.md, the brief, the architect report, late-notes (LN257..LN373, 53 rows).
- Lane: yard-trunk-lanes/only-skating/graphics. Paths: client/views.tsx, grid.tsx, behind.ts, bar.tsx, offer.tsx, test/{pages,ahead,removal-ends,rest-seen,offer}.test.tsx.
- Probed the run (scratch probe.ts, seed 7): the offer (screen.hub) stands on the reward after the first fight, on the
  opening stash (reward, opening), on the board until walked, and at a Rest (board with offDuty rest|study + hub).
  A map Rest is a board whose legal acts are offDuty (core choosingAt): the template draws no control for them on a map.
- Decided: my own zine map in grid.tsx with RunMap's attribute contract (data-stop, -kind, -been, data-path, marks),
  using the shell's mapLayout/keyKinds/stopSays/stopLine/PLOT_LINE; RunMap draws glyphs by kind only, so no party face
  per stop, no bigger hard/boss, no dotted pencil. Laid left to right (the double page), boss at the far right edge.
- Route: board with offDuty legal -> "rest" (the Rest's two choices + the offer); a rest just taken is drawn on the run
  page as a stamp (no one-choice panel); `over` "rested" only over a fight the run went straight into.
- The offer: gifts in GIFTS order (the hub's order is the weighing's, never shown), Walk on apart, the gods' line
  (bible strings gods/offer/act-N) as story words. Take carries a claim: gains debts 1.
- Re-read late-notes at this append: LN257..LN373, 53 rows, none new.
- Built grid.tsx (ZineMap, zineGeometry: rows across the page, centred rows, a fit search for the stop size with GAP 8
  between rings; the drawer runs down at 32 px least), offer.tsx (Offer, godsLine, offerParts), bar.tsx (RunBar, Debts,
  BAR_H 40), views.tsx (Run, RestStop, Reward, Shop, Fix, Ending, drawers, over, route). The offer stands in a band at
  the page's foot on every page (a side panel left the map too narrow at 1024: boss on 9b).
- Tests: offer.test (new), ahead.test (rewritten for the map), rest-seen (Rest page, regression), removal-ends (state
  from the pack, Shop prices held to the step). All green: 19 + pages. pages.test's one fault is the fight's cost claim
  on Ask Them (fight.tsx costSays: "costs 0 energy" where the card gives 2), not a page of mine.
- Filed ask T7-map-face to harness (RunMap per-stop drawing; my copy of useCourse).
- Frames unit: its "rest" frame (after offDuty:rest) is tagged page:rest; with my route it is the run page with the heal
  in the bar, and "rest-offer" is the rest page. Only the gfx sampler reads the tag. Say it in the report.
- Re-read late-notes: LN257..LN373, 53 rows, none new.
- Report written: run/results/T7/r1/p0/unit-4-pages.md. Late notes re-read before finishing: 53 rows, none new.
