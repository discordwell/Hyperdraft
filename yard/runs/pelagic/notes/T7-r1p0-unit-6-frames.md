# T7 r1 p0 unit-6-frames: notes

Unit "frames" of the architect's plan. Paths: client/facts.tsx, client/beats.tsx, client/test/facts.test.tsx,
client/test/beats.test.tsx, client/test/frames.test.tsx, client/test/frame-claims.test.tsx,
client/test/sweep-sample.test.tsx, client/test/unclaimed.test.tsx, client/test/tips.test.tsx
(client/ = yard/games/pelagic/client/).

## Log

- 2026-12-20: started. Read worker.md, the brief, the architect's report, late-notes.md (LN2001 to LN2091, 91 rows).
  No notes before this one. Lane: the graphics lane of pelagic; scratch: the seat's scratch folder.
- facts.tsx rewritten for Pelagic (truth of every VALUE field, the plates', the piles'; where: standing cards at
  floor/sources; figures: statuses, New/Rested, intent chips; staging). Frames: 81, built in about 4.5 s. The tough walk
  reaches act 3 and falls (seed 1, a3_first_frozen, turn 40): the won ending is drawn from its last state with the run
  won. Regression test in frames.test.tsx.
- beats.tsx rewritten: follower strikes wind up on the cue before their hit (one at a time), guards land on the
  follower, join arrives from the left, sink defeats the follower, a play's card flies hand to where it settles.
- frames.test.tsx: 10 tests pass. Late notes re-read: still LN2001 to LN2091.
- The outcome strip's two numbers left out of truth (facts.tsx FORECAST): with them in, every draft change (Bite, ink,
  an order) was an unclaimed control under page.says-true, 45 on 33 frames. The strip stands under END TURN's claims.
- Open for the fight unit / integrator: fight.tsx draws no data-card-uid/data-card-zone on the follower anchors and the
  source tokens, so installed-card-seen fails on 61 cards across the fight frames (facts.test.tsx's last test is red
  until it does); the scry panel's "keep nothing; discard" press has no claim (page.says-unclaimed on fight-scry).
- beats.test.tsx (6) and frames.test.tsx (10) pass; facts.test.tsx 8 of 9 (the one above). tsc clean on both configs.
- Carmine (boss_3) had no staged blow: his opening hand holds no card at a foe. Staged on the first turn that holds
  one; frames.test.tsx holds every boss staged. 84 frames.
- The client's vitest.config.ts resolves no `three` now that table.tsx imports the skin: client tests that import
  table.tsx fail to load under it. Ran with a scratch config that aliases three to the shell's copy. Named in open.
- Final: frames 10/10, beats 6/6, facts 8/9, unclaimed 2/2, frame-claims 2/2, sweep-sample 1/1, tips 2/3 (the two red
  are fight.tsx's). tsc clean on both configs. Report written. Late notes re-read: LN2001 to LN2091, 91 rows.
