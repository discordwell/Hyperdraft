# A3 r1 p1 author-4-p-show notes

- 2026-12-18T01:06:46Z started. Lane: yard-trunk-lanes/harness (branch yard/beast/A3). Part P-show: mechanics/cage/pool/show.ts, mechanics/cage/ops/show.ts, test/pool/show.test.ts.
- Read: worker.md, brief, late-notes (131 rows LN6..LN416, S1-Q1, S1-Q2), contract.md, synthesis 5.4/7/8/9/10/12, fixer F1/F2/F4. Lane files: types.ts, kind.ts, cards.ts, ops/family.ts, ops/index.ts, skeleton.ts, kit.ts, rules.ts, words.ts, value.ts, counts.ts, scales.ts, fake-room, cage-fixture.
- Design decisions (draft numbers):
  - On Camera: fam.show.cam[uid] stacks; paid once a card at the first Fright landing on it during a card (port.card() non-null), Hype += stacks, immediately (so a reader later in the same card reads it). Ends when caged (pruned at door). Count "On Camera" on foe, mechanic "the show".
  - "Hype a card gives" = Hype now less Hype at the card's start (baseline at played, turnStart, init). Superfan and Running Commentary's price use it in the loud fold.
  - stream n: turn start, n x On Camera stacks on loose things; hypeBlock n: turn start, spend all Hype, Block spent x n (copies add n); hypeLoud n: Loud + n x Hype given; premiere n: spend all, n Fright per Hype spent; hypeByNoise n: n% of the big noise.
  - Running Commentary: at played, a card that gave Hype and frightened a thing draws 1; price Loud +2 on a card that gave Hype.
- Words that differ from plan.scalesSaid (integrator moves): Going Live "half the big noise this turn"; Live Stream "for each On Camera on a loose thing" (fixer F1 stacks).
- Built: mechanics/cage/pool/show.ts (19 cards at the skeleton's shape), mechanics/cage/ops/show.ts (7 words, On Camera count, Running Commentary), test/pool/show.test.ts (50 tests pass). tsc clean on my files.
- Checks (lane, verdicts in seat scratch checks/): mechanic.contract pass, engine.text-from-data pass, engine.player-text-words pass; mechanic.scales-said: my 3 faults are plan.scalesSaid words (Going Live, Live Stream, Superfan collides with "your Hype" regex) -> integrator. content.card-words: only Bury the Tape over (not mine). page.look-alike throws "removeFromHand: card 7 is still resolving" (not mine); my own read: Superfan and The Crowd Goes Wild open "Gain # Hype." and are used up -> 13 pairs; fix = power word first (skeleton change, integrator).
- Fire probe (greedy, 40 Act 1 Hard fights, starter-1 + 8 Show cards): every Show card played; show:on 32, camera 126, stream 5, front 9, fan 14; with Commentary: price 111, drew 153, wins 28 -> 35 of 40.
- Art handoff rewritten in the lane (--since trunk's): mine card.beast_{shout_out,thumbnail,like_sub,going_live,live_stream,front_row,superfan,premiere}, relic.beast_commentary.
- P-marks' family creates fam.marks during a no-op dry play (spentForNothing would never refuse) — not mine; report.
- Tidied ops/show.ts (frightened reads the port's card only where On Camera or Commentary needs it; worth constants named). Turn-search probe (t2, 38 Act 1 Hard fights): every Show card played at least once; On Camera 10/38, Live Stream 2, Front Row 5, Superfan 14.
- Filed asks to graphics: A3-card-{shout-out,thumbnail,like-sub,going-live,live-stream,front-row,superfan,premiere}, A3-on-camera-count, A3-loud-lift.
- Empty the Warehouse (P-giveaway) throws removeFromHand while resolving: page.look-alike and counts-explained throw on it.
- Report written: run/results/A3/r1/p1/author-4-p-show.md. Late notes still 131 rows.
