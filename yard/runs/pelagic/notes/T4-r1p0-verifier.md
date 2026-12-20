# T4 r1 p0 verifier notes

## 1. Start
- Lane: the gameplay lane (from `pnpm yard stage where`). Scratch: the seat's scratch folder.
- Late notes read at start: LN2001..LN2085 (85 rows incl. LN2019-2021 King Below rows -> not mine per LN2022).
- No prior notes; starting fresh.

## 2. Baseline (late notes re-read: still LN2001..LN2085)
- Working copy of the lane's yard/ and docs/yard in scratch (node_modules linked). Lane tree untouched.
- Copy: `vitest --project game games/pelagic/test` 35 files, 449 tests pass.
- Gate in lane at 1a939f8c4: first nine checks pass (research.names-list pending).
- Read: integrator, architect reports (claims only); synthesis sections 1-14 (rule text).

## 3. Breaks (late notes re-read: unchanged, 85 rows)
- Gate in lane: all ten pass (verdicts in the game's check scratch).
- Mutation runner `tools/mutate.py` in scratch; batch 1 = break list `muts1.json` (promises 1-31 + cards/keepsakes), each applied to the copy, full game tests, restored. Running.
- Read so far: round.ts, floor.ts, mana.ts, hand.ts, cardop.ts, turn.ts, state.ts, block.ts, foes.ts, ink/bill.ts, ink/fight.ts, payload.ts, cards.ts, lean.ts, rival.ts header.
- Candidate finding: deck foe (F1 other arm) has no sources, mana = Bold rises (as-built marks "differs"); a striking player keeps it at 0 mana.
- foes.test.ts (24 tests, vi.mock) runs in the `game-isolated` project, not `game`: batch 1 misses it, so every survivor is re-run with both projects in a second copy (`work2`). Head: 473 pass across both projects.
- Text game (seed 3): a card in hand shows no cost and no body ("Lanternfish: Shoal."); cost only shows as "N short" when unplayable. Confirms integrator's open 3.
- Dead: F7 inkLine (read by no module), F12 shop-lean (`shopWeight`/`shopMissing` called by nothing; promise 21's shop tests test those uncalled functions). F9 is read by players/forks.ts lookDeck: live for its measure.
- Mussel Shell: `mostHealth` read only by words/value/terms; core has no relic max-health rule.
- LN450 overloads: "bite" (food eaten / Maren's Bite), "rest" (Rested / the Rest stop), "Glow" (colour / Glowing floor).
- Batch 2 (check-read breaks, work2): scales-said catches C1/C2; card-words C3; contract C4 (value writes), C5 (L62), C8 (pocket), C9 (progress falls). C6 (grow in one order) PASSES mechanic.contract (harness gap, ask T4-grow-orders) and is caught by payload.test.ts.
- Probe LN2017: Light Up then a practised Rockfish (joins ready): Rockfish strikes at 2, not 3. Same pump-all shape as Out of the Cloud.
- Survivors so far (both projects): P3d (ten-card cap: test reads handCap), P4b (round lets a new striker; problem refuses: equivalent at system level, core checks problem), P6c (Gape path), P9b/P9c/P9d (block rule's steps, Dazzled), X1 (Glow card glows), X4 (looks reset), X5 (At glow), X7 (Beckon), X13 (Glass Bottle), X17 (Hot Light per Shoal).
- P11c (hunter heals each turn) wedged one worker in a sync loop; killed; 22 failures recorded.

## 4. Close (late notes re-read: unchanged, 85 rows LN2001..LN2085)
- Batch 1 complete: 101 breaks, 84 caught, 17 survived (P3d P4b P6c P9b P9c P9d P13d X1 X4 X5 X7 X13 X17 X18 X20 X22 X23). P4b is equivalent (core checks problem): no finding.
- X22's edit removes every shoalStrike trigger: Lantern Shark's fry and Barreleye's draw both untested.
- C7 run: promise 11's test title renamed; engine.promise-examples still passes because the check reads the whole test file and the section comment in turn.test.ts names promise 11. The check's own `needs` says the title. Harness finding.
- Rechecked by grep at close: mostHealth read only by words/value/terms/data; tuning inkLine read by no module; shopWeight/shopMissing called only by lean.test.ts; rivalMana = s.bold.
- Light Up says "Your followers get +1/+0 this round" (marks every follower), so LN2017 applies to it; reported with a decision for the owner.
- Report written to run/results/T4/r1/p0/verifier.md. Lane untouched; scratch copies restored clean.
