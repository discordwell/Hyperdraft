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
- Client tests: 35 files, 629 pass, 1 expected fail. Wiki check passes. The proposal gate's reader finds no fault in `run/changes.tsv`. The builder's own numbers come out the same from his raw files with my pair tool. His census file agrees with his report but for Light the Room (2,367, not 2,377) and Temper (1,983, not 1,984).
- The builder's cause for Counting Stones ("draw buys choice, not plays") is the claim the refuter measured wrong (one card more a turn: +8.5 [+3.0, +14.0]). Probing it with two Cairns in the deck (dev[0..150)), with Through-Stone, and the lone pay of the six cards that newly go unplayed.
- Delve's tests: 68 files, 1,333 pass (2 expected fail, 1 skipped, 2 todo). Typecheck of `games/delve` clean.
- HEADLINE, confirm[300..600), paired: the lane against the old content and old policy: won 149 to 204 of 300, +18.3 [+12.2, +24.4] (the builder's +20.0 on [0..300)); Act 1 deaths 77 to 40, -12.3 [-17.1, -7.6]. Deaths per run that reaches the act: 25.7/21.2/13.8% to 13.3/10.8/11.3%. Stalls 3 to 2.
- Counting Stones beside two Cairns: +0.20 fights a run [-0.21, +0.61], won +1.3 [-4.2, +6.9] (dev[0..150)) over Rubble in its place: it stands, but for the pay and not for the refuted reason.
- FOUND: Freeze and Thaw (one of the six cards that newly go unplayed) pays +4.53 fights a run [+3.94, +5.12] over Rubble (the builder's own measure, dev[0..150)), won 15 to 50, Act 1 deaths 86 to 0. Its weight is -3.83, so the reference takes it at 1 of 110 offers. The same player defect the builder mended for fourteen others. Of the six: Set the Foot +0.04 [-0.23, +0.31], Mother Lode -0.10 [-0.50, +0.30], Brittle Ground -2.99 [-3.66, -2.33]. Through-Stone beside two Cairns: -0.10 [-0.59, +0.39].
- Both stalls of the lane's arm (confirm index 302, 589) are the player's by `sim:ends`: the wider player wins each in 4 turns.
- Running: w-ft (the lane with Freeze and Thaw at 65) on confirm[300..600), and the lone pay of the other Cracks starters added at A4.
- `lane - drafter alone`, confirm[300..600): won +2.0 [-3.1, +7.1], Act 1 deaths -1.3 [-4.1, +1.4]: the builder's -3.7 [-7.0, -0.3] does not come back on new seeds (pooled over 600: -2.5 [-4.7, -0.3]; won +3.2 [-0.5, +6.8]). Drafter alone against base: +16.3 [+10.7, +21.9] (pooled +16.0 [+12.1, +19.9]). The lane pooled: 417 of 600 won (69.5%).
- Both new tests fail on the old tree (4 of 4) and pass on the lane.
- Why no trophy reads as acting on a Cairn: the builder's cause is wrong. With one Cairn set, the share probe replays each fight's recorded rows, the first row lays a card on the block the Cairn holds, the play is refused, and the replay stops: 0 of 120 recorded steps taken. Stonemason's Gloves reads Cairns at every Work and still reads 0 for that reason.
- Killed my fourth whole-run arm (the lane's content with only the drafter's two weights) to free the lock. Counterweight's lone pay +0.19 [-0.08, +0.46].
- My first card arms (the old tree against the lane, both on the lane's policy) are thrown out: at the trader that policy buys the other changed cards, which the old tree holds unbuffed, so Hush read +2.07 for a reason that is not Hush. Done again as the builder did it: one tree, one policy, one card's course put back (`k-*`, confirm[300..)).
- Prospector's Lamp alone -0.99 [-1.56, -0.41] over Rubble (dev[0..150)). Late notes: 257 rows, unchanged.
- w-ft (Freeze and Thaw at 65, confirm[300..600), against the lane): taken at 93% of 115 offers and laid in 69% of the hands that hold it; Act 1 deaths -2.0 [-3.6, -0.4], won +1.0 [-1.4, +3.4].
- The other Cracks cards A4 added pay as much alone (dev[0..150), over Rubble): Drill the Line +3.93 [+3.31, +4.54] (weight -0.33, taken 2%), Wedge Cairn +3.57 [+2.96, +4.17] (-3.83, taken 0%), Scoring Iron +3.01 [+2.40, +3.63] (11.17). Running w-cracks: all three unpriced ones at the builder's rate (65, 57, 52), confirm[300..600).
- Split the Stone, buff against as it was, confirm[300..450): +3.79 [+3.19, +4.40] fights a run (the builder +5.21 on [0..100)).
- Ask filed: `A6-share-replay` (harness).
- Raising Hush or Wheelbarrow now raises only the added Guard (6, 9, 13), a Brace's numbers: LN735's case.
- w-cracks (Freeze and Thaw 65, Drill the Line 57, Wedge Cairn 52, by the builder's rate; confirm[300..600), against the lane): all three taken (80 to 93%) and laid; won +0.0 [-4.2, +4.2]; Act 1 deaths -4.7 [-7.1, -2.3], Act 3 deaths +5.3 [+1.8, +8.9]. So pay alone in a starter that takes nothing buys Act 1 and does not buy the run: the rule the builder priced twelve cards by.
- Buffs against the card as it was, confirm[300..550), 250 seeds: Hush +0.48 [+0.21, +0.75], Muffle +0.44 [+0.15, +0.73] fights a run. Both hold.
- Late notes: 257 rows, unchanged. Left to read: Lamp Niche, Read the Stones, Fault Line, Shake Loose.
- Buffs against the card as it was, confirm from 300: Wheelbarrow +0.56 [+0.22, +0.90] (250 seeds), Lamp Niche +1.34 [+0.83, +1.85] (150), Read the Stones +1.74 [+1.22, +2.26] (150), Fault Line +2.90 [+2.22, +3.58] (100), Shake Loose read last. All hold.
- Real check `balance.proposal-gate` run on a scratch copy of the run folder: passes (11 rows). `content.fire-census`, the same way: fails, 14.
- LN563 probe, one hand-built board (three tall walls, a Muffle and a Shake Loose added): laying only the pair earns 12 loose ore over 50 turns, unheard, no health lost, until Shake Loose's own hits end the fight. Without the Muffle the noise kills by turn 19.
- Two trophies alone act on lights (Ever-lit Lamp's Lampstone, Sun-Stone); LN177 asks for 3. That half of core-share is the game's own gap.
- Shake Loose against as it was: +4.64 [+3.64, +5.64] (100 seeds). All eight buffs hold.
- Report written: `run/results/A6/r1/p0/mid-check.md`. Late notes: 257 rows at the last read, unchanged.
