# A4 r1 p0 integrator notes

Lane: the gameplay lane of beast (yard/games/beast/...). Scratch: the seat's scratch folder (pnpm yard stage scratch).

## Start

- Read worker.md, the brief, the three authors' reports.
- Authors' work is uncommitted in the lane: content/act1, act2, act3, tests, shared edits to mechanics/cage, types, bible/story.ts, map/story tests, client dress test.
- Plan: checkpoint each author's unit, then join (content/index.ts, map.ts, fights.ts), plan.ts counts, step judge, art handoff, loop, gate, sims.

## Checkpoints of the authors' units (done)

- 233eb0764 author-act-one (act1/, act1 test, bible/story.ts with all three acts' lines, story/map tests, client dress test).
- e7287178e author-act-two (act2/, act2 test).
- ae15cfd5c author-act-three (act3/, act3 test, cage data/index/words, types, cage-check test).
- Late notes read at start: LN6..LN489 (none placed at A4; the brief's rows hold the A4 ones).

## Next: the join

- content/index.ts takes all three acts; content/map.ts PLAN pools from the three; fights.ts re-points at the acts.
- Tests act1/2/3 build joins in memory with indexById: they will throw duplicate ids once the pack holds the acts. Update to read the pack.

## 2026-12-19 checkpoint: join
- a5b337b85 "integrator: the three acts joined into one pack": content/{fights,map,index}.ts, bible/plan.ts, examples/{cards,dare}.ts, 10 tests.
- map.test now reads every act's floor from the pack over 300 dev seeds each; Act 1 specific rows keep Act 1.
- Beast suite (no sweeps): 46 files, 1280 tests green; tsc green.
- Next: client unit (fixtures.ts to the real acts, dress ROOMS, art/tables per act), asks (T5-block-job, A1-optional-steps, G2-ruth-flag, G2-boss-trophies), sims, gate, art handoff.

## 2026-12-19 checkpoints: client, cells, art
- 535b247aa client on the three acts (client/acts.ts replaces fixtures.ts; every page reads the pack; flag meaning "goes on ahead of you to the front gate" in all three acts).
- f8a3f2569 cells on the run's row across acts (G2-cell-act; regression in test/pack.test.ts).
- 992799eeb art tables: 33 new things + 4 people as words for the 3D redo (REDO_ONLY), places per act ground.
- 4784d1f18 fixture removal (checkpoint skips a path removed with git rm: unstaged it, then the checkpoint committed it; harness ask).
- Verified: game tsc, client tsc (src+tests), art tsc; beast tests 1281 green; art tests 21 green; client suite 447 green.
- Late notes re-read: still LN6..LN489, nothing new.
- Next: asks (G2-ruth-flag, G2-boss-trophies, G2-cell-act answer; T5-block-job, A1-optional-steps), plan.ts unfired, art handoff, pnpm game, gate, sims.

## 2026-12-19 asks
- 993f14483 run line drops the block (T5-block-job; regression test/words.test.ts). The ask was already declined to me, so `yard ask --answer` refuses it; the fix is in the report.
- plan.ts unfired: boss trophies' reason now true for three acts (checkpoint "boss trophies offered past a boss").
- Answered G2-ruth-flag, G2-boss-trophies, G2-cell-act.
- A1-optional-steps: not built this round (judge in cage close + page line + pay + or-prize choice + bot use is a mechanic of its own); already declined, so it goes in the result's open list.
- Next: art handoff, pnpm game (bg), gate (bg), sims random/greedy x regular/hard.

## 2026-12-19 loop and handoff
- art handoff rerun into run/: 464 keys, 56 with a final, 408 with nothing, 16 finals no key names; since the last: 183 added, 0 dropped, 0 renamed, 112 reworded; finals 0 gained, 0 lost.
- pnpm game: 41 of 42 steps green (timeouts rerun alone and passed). The one failure: games/beast/audio/audio.test.ts:209 pins PACK_BOSSES to beast_counting alone; the pack has three bosses. Graphics' file: ask A4-audio-bosses.
- Harness gap filed: A4-checkpoint-removed.
- Running: sims random/greedy x regular/hard, 40 dev runs each. Then the gate.

## 2026-12-19 sims, art fix
- Sims, 40 dev runs each, all ended (0 capped): random reg 0 won (all end Act 1); random hard 0 won (Act 1); greedy reg 0 won (Act 1 10, Act 2 24, Act 3 6); greedy hard 0 won (Act 1 23, Act 2 17).
- art tables: the Thing in the Wall and the Thing in Gold redrawn as act1/things.ts and the author's table say (checkpoint 32512edd9). Handoff rerun: same change list.
- Gate running (pnpm yard stage gate A4).

## 2026-12-19 gate
- stage gate at 32512edd9: every readable gate passes. fights.every-fight-ends and content.boss-threatens read nothing (measures job; stage gate bars inline measures). core-share band as A3 (LN436). story.seams advisory: harness passes no safe place (ask A4-seams-safe). words.cold-read-list: no browser for frame facts (ask A4-gate-browser). run.client-suite stopped at 240 s under load.
- The gate wrote its verdicts into the lane's yard/runs/beast/verdicts/A4.json (untracked); moved to the seat's scratch to keep the lane clean.
- Running: sim:ends, 40 Hard dev runs of the expert, into scratch, for the seat's own reading.
- Late notes re-read: LN6..LN489, nothing new.

## 2026-12-19 end of round
- sim:ends (seat's scratch, 40 Hard dev runs, expert): 559 fights, 0 cannot end, 64 slow, 3 the player's.
- Report written: run/results/A4/r1/p0/integrator.md. Lane clean at 32512edd9.
- Late notes at last read: LN6..LN489 (146 rows), nothing added during the round.
