# A3 r2 p0, judge-sameness: notes

- 2026-12-17. Started. No notes file before. Late notes read: 192 rows, LN1 to LN376. Lane: the gameplay lane,
  `yard/games/delve/` at `deec99cd6`. Nothing in the lane changed by this seat.
- Pool read whole from the engine (the seat's scratch `dump.ts`, `pool.json`, `cards.txt`, `keepsakes.txt`): 102
  card kinds (6 starter, 36 common, 39 uncommon, 21 rare), 47 keepsakes offered and 7 held (`WAITING`), 5 statuses of
  the game's own. `sig.py` strips numbers and groups by structure (`sig.txt`).
- r1's merges held: none of the 66 names r1 sent away is back in the built pool.
- Found, to the report: six merges (Staggered Stones into Double Shift, Quarryman's Bar into Brittle Ground, Hail of
  Stones into Hammer, Read the Stones into Capstone, Sap into Find the Grain, Ore Cart into Mother Lode); one scaler
  cluster (Light the Room shares Temper's structure); one count pair (oreDug and oreBeyond); templates and kept near
  pairs listed with what keeps each.
- Checked in code: `twice` (work.ts) and `refire` (ops/walls.ts) both add one fire to a block, so Double Shift covers
  Staggered Stones; Ore Cart's ore goes to `extra`, read by no count (ops/dig.ts), though ROAD_POOL lists it as a
  lode partner; the text screen's seam line shows ore dug (dug + loose), and Burst reads `beyond`.
- Report written: `run/results/A3/r2/p0/judge-sameness.md`. Late notes read again at this append: 192 rows, LN1 to
  LN376, none added since the start.
- Checked before writing: Hammer's two `hit` ops each find the front foe as they land; `statusOnHits` with `by: "edge"`
  skips a hit that is not an edge's; no card reads `oreDug` but Tailings Heap; the text screen's seam line shows the
  `oreDug` number, Burst's tooltip shows `beyond`. The dud census is untrusted at this gate, so Ore Cart's merge rests on
  structure.
