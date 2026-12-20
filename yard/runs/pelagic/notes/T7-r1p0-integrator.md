# T7 r1 p0 integrator notes

- 2026-12-20: started. Lane is the graphics lane of pelagic. Read the brief, the architect's report. Reading late notes and unit reports next.
- Read late notes (91 rows, LN2001..LN2091, none new), the 8 unit reports. Nothing of T7 was committed at start.
- Checkpoints committed in the lane, one per seat: architect 688d16438, engine e99203adb, fight 252f9440d, run 1fc24e65b, stops ec6a7f616, look 94f02e457, frames 466e01e63, words 4402d0e8e, screens 78f21a67f. No tracked file shrank by half.
- tsc clean on both client configs at the joined tree.
- Integrator's list from the units: shape.tsx PgAction `never` fix + pending-draft comment + VALUE.deck; vitest alias three; game.json art.screens; fight.tsx data-card-uid/zone on followers and sources (installed-card-seen), END TURN tip on fight-scry, scry press claim.
- Join 1 committed: PgAction fixed (engine casts gone), pending-draft comment, VALUE.deck, three alias in client vitest config, game.json art.screens, fight.tsx data-card-uid/zone on follower anchors + source tokens, END TURN reason when no key (scry), PgObs.scry (each scry answer's unseen count from the pack's own step) + claim on each scry press; regression test in fight.test.tsx. Note: Pelagic puts let-go scry cards at the bottom (cardop.ts), so BOTTOM is right.
- Client suite: 200/201; sweep-sample timed out at 300 s in parallel and alone (380 s alone, load ~5). The loop reruns a timed-out file alone at 4x its timeout.
- Art handoff rewritten to scratch with --since the architect's: 0 added/dropped/renamed/reworded, finals unchanged; content unchanged in the lane since 16f04d8c7, so the architect's handoff stands.
- stage-sample written: run/results/T7/r1/p0/stage-sample.json (4 figures at both sizes; no multi-target or multi-hit action in 121 tried).
- Next: pnpm gfx (timed), pnpm gfx:input, screens, gate, cold read, asks.
- pnpm gfx --game pelagic run 1 (after join 1): FAILED in 1576.4 s (26 min 17 s wall), on a machine at load 4 to 9. Typecheck ok; build 74 s; shell tests 79 s; frames 84 frames/100 pictures, 4 failing (shop @3 sizes: removeCard:N not on page, LN2089; shop-removal @1440: buyCard and leaveFence behind the open list, same LN2089 family); client tests: sweep-sample timed out in parallel (317 s), passed alone 277 s; facts ok (84 frames, 5 sizes, phone 4 sizes, 33/33 plants), 671 s; phone run FAILED 702 s.
- Phone run failures: (1) fold mismatch 'the presented deck differ' on setting/button steps (module emits no cardGained/cardRemoved) -> ask T7-setting-events to gameplay; (2) step-aside timed out: derivePlan (play-plan, ~10 min here) is inside its 300 s timeout -> ask T7-plan-timeout to harness; (3) WebKit not installed -> ask T7-webkit to harness. FINDING phone frames median 66.7 ms > 33 ms (screen.phone-frame).
- Late notes re-read: still 91 rows.
