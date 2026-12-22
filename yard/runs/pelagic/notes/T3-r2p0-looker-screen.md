# T3 r2 p0 looker-screen: notes

- Lane: the gameplay lane of pelagic (branch yard/pelagic/T3, head 3688d0b94). Scratch: the seat's own scratch folder.
- Late notes read at start: LN2001 to LN2065 (65 rows, 497 lines).
- Read: worker rules, the brief, the T3 gate (graph.ts: contract 6.1, three growth systems L9, risk writes none of the defining state L62), the r1 verdict (session passed by hand).
- Plan: read docs/yard/pelagic/mechanic/synthesis.md through the screen lens (every state the mechanic adds, every control it asks for, at each size of the size grid); read the size grid; read the shell's card face, the kept look's screens (skin/screens.ts, bible/screens.json); render what exists of pelagic at each size.

## Progress (after reading)

- Late notes re-read: still LN2001 to LN2065, no new rows.
- Size grid: SIZE_GRID in yard/harness/targets.ts, five desk sizes from 1024x768 to 2560x1440. No phone size (LN2009 is T7's).
- No client exists yet (game.json names none). The screen read is T6's kept look (graphics lane renders of the composed screens, final/lime-mat/screens, at 1024x768 and 2560x1440) against the mechanic document's states and controls, plus the shell and core types the screen reads through.
- Measured figure boxes on the 1024x768 masks (scratch figures.py): Maren 233x201; followers 157-208 wide; foes 188-517 wide; Maren's side holds Maren and two followers; the foe side holds one to three.
- Findings drafted: floor population (no cap; Carmine's opening up to 9 kit followers and four squid); orders eat/tend/wait unmarked and no gesture; guard line and kin block line share one look; no `observe` in 6.1/6.2; preview assigned to `endTurn.forecast` (PayloadFire only) and leaves out Bold; Lit status against an always-lit floor; spend picks share the hand's press; Grown and Mana by colour do not fit CountDef; round strip and words at rest; sources row and its double; ink bill on a deck not drawn; terms missing for shown states.
- Read and not a T3 defect: LN2052 cost face (CardSlots.cost lets a game draw its own coloured cost from its pack); hand of ten (shell hand.ts fans up to eighteen at 1024x768).

## End

- Late notes re-read before finishing: LN2001 to LN2066 (LN2066 came while I worked, placed T4).
- Report written: run/results/T3/r2/p0/looker-screen.md, thirteen findings (one at 3, seven at 2, five at 1). No ask filed; no code changed.
