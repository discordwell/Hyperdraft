# T7 r1 p0: unit-4-pages notes

- Lane: yard-trunk-lanes/graphics. Paths: client/views.tsx, client/grid.tsx, client/behind.ts, client/test/pages.test.tsx.
- Scratch: yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-4-pages
- Read late-notes LN6..LN44 at start.
- Wrote grid.tsx (beast's map: kinds' marks, stop words in the game's own, layerOf with passed/open/map, BehindItem),
  behind.ts (a named flag of a walked-past Hard room is marked; bar count), views.tsx (pages: run, rest, reward, shop,
  study, ending, drawers, scene; parts functions for tests). tsc: only look (art.tsx) and fightKeys (fight.tsx) missing,
  the neighbours' exports.
- Found: harder-way's payWords cannot read a trophy (relic) pay; RunMap joins a stop's name and its left words with no
  stop; RunMap's inks cannot be set by part for the plan. Asks to file. Late notes still LN6..LN44 (no new rows).
- Drew the plan myself (grid.tsx SitePlan) with RunMap's page contract: the kept style's 4-the-run look. Built to my
  scratch (vite --outDir), served on 4977, shot pages via the shell hooks (frames + loadSave). Fixed: wide rooms only for
  named kinds; title block fit; key order; shop goods 128 wide; small faces drop the Loud chip and stand taller; ending
  shows the bar and only the pen's block line; a Rest is drawn on the run page (the shell declares the map on the run
  page alone: a rest page with rooms fails screen.map-undeclared). Tests 15 green.
- Asks filed: T7-harder-pay-words, T7-stop-line, T7-plan-inks (harness), T7-post-word (gameplay). Late notes unchanged.
- Done: report at results/T7/r1/p0/unit-4-pages.md. Golden rule checked in the page at five sizes, no faults; mouse
  travel and plotting work. Late notes last read: LN6..LN44. Server on 4977 stopped.
