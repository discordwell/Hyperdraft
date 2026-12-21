# A4 r2 p0 integrator notes

Lane: the gameplay lane of beast. Scratch: the seat's scratch folder (pnpm yard stage scratch ... --seat integrator).

## Start
- Read worker.md and the brief. No notes of mine before this.
- Late notes read: 146 rows, LN6..LN489 (plus S1-Q1, S1-Q2). None placed at A4. LN436/LN437 (A6) are this round's two bands, which the fix seat answered.
- The fix seat's work is uncommitted in the lane: mechanics/cage/ops/{giveaway,show}.ts, test/pool/{giveaway,show}.test.ts, packages/sim/src/share.ts, packages/sim/test/share-trophies.test.ts (new).
- Plan: checkpoint the fix unit, then pnpm game, the gate, sims random/greedy x regular/hard. No card/foe/place changed by the fix, so no art handoff unless the join changes one.
- Fix tests green in the lane (share-trophies, share-laid, giveaway, show: 112).
- cff71ecab checkpoint "A4 r2 fix - the share reading and two count sentences" (6 files). Lane clean.
- Next: pnpm game (bg), then the gate, sims random/greedy x regular/hard.
- pnpm game (1278 s, load ~8 with another game's loop): 41 of 42 green; every load timeout passed run again alone (the loop's own rerun). Audio tests now green (22): A4-audio-bosses no longer reds the loop.
- The one red step: tsc tsconfig.test.json, packages/sim/test/share-trophies.test.ts(96,26): '"relic"' is not a CountSource (the fix seat's Spool fixture). Mended to "turn" (CountSource is "card" | "turn"); tsc -p tsconfig.test.json clean, share-trophies 4 green. Checkpointed.
- Next: the gate (pnpm yard check --stage A4) in bg, then sims.
- Sims at 7fa39182c, 40 dev runs each, --workers 4, into scratch: every run ended, 0 capped. random reg 0 won (Act 1 40); random hard 0 won (Act 1 40); greedy reg 0 won (Act 1 3, Act 2 33, Act 3 4; 39 reached a boss); greedy hard 0 won (Act 1 15, Act 2 25). As r1: no winner is A6's tuning (L92).
- Gate running (yard check --stage A4) since 23:27; at the boss reading.
- Gate: the boss reading finished (~00:14, 10 chunks at 2 workers after ~28 min of runs); now the player-cause reading (discover cause, p4). fight-ends to follow.
- Late notes reread 23:45: 146 rows, nothing new.
- Gate 01:00: content.boss-threatens (band) passes, examined 12 (boss reading + player-cause made fresh in the game's scratch).
- Gate 01:34: core-share, count-twice, counts-explained (bands) pass; map-made, owner-numbers, player-text-words, boss-acts (gates) pass; rare-pity, summons-census pass. Now fights.every-fight-ends.
- 02:05: fights.every-fight-ends making its reading (sim ends, p4, 200 Hard runs, 2 workers) since 01:29. Late notes still 146 rows.
- 02:45: still the ends reading. Report drafted in run/results/A4/r2/p0/integrator.md (gate, open, left to fill).
- 03:35: still the ends reading (2 h 6 min, 2 workers).
- 04:35: still the ends reading (3 h 6 min).
- 05:30: still the ends reading (4 h).
- 06:15: fights.every-fight-ends (gate) passes, examined 3739. fights.first-turn waits for worker slots (another game's ends reading holds them).
- Gate done 06:25 at 7fa39182c (verdicts in the game's scratch, checks/beast/verdicts/A4.json): every gate and every band passes (boss-threatens 12, core-share 122 with used up's trophies 3 of 58, count-twice 15, counts-explained 15, safe-wait 170; every-fight-ends 3739 fights, 0 cannot end, 34 slow, 3 the player's; first-time player 30 runs, 0 soft locks). Advisories failing: story.seams (the same 6 entries as r1: no safe place read at either seam; ask A4-seams-safe) and words.cold-read-list (no frame facts; Playwright 1.65 wants chromium-1254, the machine has 1260; ask A4-gate-browser).
- The bible's seam names the safe place (the Beast's own block) as a told step; the built act starts on row 0, the cold open fight, after the heal and opening. Left as r1 judged it: the heal comes before the fight, so the advisory is the reader's (A4-seams-safe).
- pnpm game running again at the head (7fa39182c) for proof after the test mend.
- pnpm game at 7fa39182c: ok in 1557 s, 42 of 42 (five load timeouts passed alone). Lane clean.
- Report written: run/results/A4/r2/p0/integrator.md. Late notes at last read: 146 rows, LN6..LN489, nothing added during the round.
