# A6 r1 p0 mid-check notes

## 2026-12-21 20:5x start
- Lane: the gameplay lane of delve. Scratch: from `pnpm yard stage scratch`. The builder's work is uncommitted in the lane (16 files changed, 2 new tests).
- Read worker.md, the brief, builder, refuter, diagnosis-a, diagnosis-b. Late notes: 257 rows, LN1..LN749.
- Plan: remeasure on confirm seeds the builder did not use (he used confirm[0..300) and confirm[0..100)): base (old content, old policy),
  drafter alone, the lane as it is; then each of the eight buffs against the card as it was; then the tests, the client's too
  (the builder ran `games/delve/test` only), and the checks that read the changed files.
- Set up: a copy of the lane's committed tree (old content 239f3722286ff68d) in my scratch; it plays A5's reference rows 12 of 12 on confirm[0..12). The lane's content now hashes d1ac30d71588760b.
- Whole-run arms running on confirm[300..600): old content and old policy (w-base), the lane (w-lane), old content with the drafter's two weights (w-drafter), the lane's content with those two weights only (w-lanedrafter). Card arms follow on confirm[300..450) (Hush, Muffle, Rubble on [300..600)).
- Client save tests pass (198 of 198; 4 skipped): 239f is on the client's released list.
- `content.core-share` re-read: fails, as the builder says (cairn 0 trophies, lamplight 0).
- `content.counts-explained` re-read (the builder did not): FAILS after LN463's edit. noise.toward showed what it does in 21 of 79 fights.
- The Cairns count's new `set` (LN421, LN679): the share probe with it reads 59 of 119 cards on Cairns (not 56), and 46 of the 59 name no Cairn in their data (Pick, Mattock, Chisel, Brace, Hail). The count builds a plain Cairn, which lifts every card to its right a tier, so any card that hits harder reads as a payer. Built from a Standing Stone it reads 55 (42 false), from a Waymark 27 (14 false). By the data 16 of 119 (13.4%) name a Cairn; Set the Foot, Capstone and Read the Stones do and the probe misses them. Tool: scratch `tools/share.ts`, `tools/truth.ts`.
- Seed 1002460 (dev index 351, Marl's Lamp) stalls on the changed game too, with the new drafter: `sim:ends` reads `game`, "cannot end". Greedy, first-time and rollouts players, played on from turn 60, stall too. But a plain hand that lays the edges it holds (Adze, Pick, Chisel) wins it from turn 60 in 17 turns at no health lost (scratch `tools/hit.ts`). So a person can end it: the fault is the leaf all the sim's players share, not the fight.
