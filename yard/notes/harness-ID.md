# Harness unit ID: the IB lines in the harness, the share rule, the cause on a budget, a bound on one decision

Brief 5.46 and 5.47. The owner, 2026-12-14: "I want to have production results that aren't being held back by endless
rounds of gating and measuring." 2026-12-15: "Be less excessive about the gates."

Progress log; the report is the last section once the unit ends.

## Progress
- 2026-12-15 ~21:00Z worktree yard-id made from origin/yard-ib 0a25ee3a1 (after two Mac restarts cut the first tries);
  pnpm install done. Read IA, IA-check, IC, IB, IB-check.
- Step 1 done (bbc378c29, 6bea92881). IB's lines: job estimate asks a budgeted tool's bin `--estimate` (census, growth,
  and the cause once item 3 lands) in the folder the job runs its chunks in, not `dirname(runs)` as IB's line had it (a
  lane's job reads the trunk's runs folder, whose checkout holds other code, so the spend's key would differ), and takes
  the least of that and the tool's last finished run (a budget is a ceiling; the stub's whole census costs seconds).
  Census and growth lines say "not settled" and the budget's line. Share rule: lab-result.ts `fewWins` (count on the
  full sample, Wilson 95% top under least/full on fewer), `winsUnsettled` (what a reader says of a sample too small),
  `nobodyWins(won, runs, point, full = runs)`; dud census and wins-through pass the census's base runs with
  `seeds.runs` as full; growth reads its best drafter's own runs. Tests: harness/test/id-share.test.ts (4) and
  harness/test/machine/id-estimate.test.ts (2): red at the base's checks/jobs/cmd (4 of 4 and 1 of 2 failed), green at
  the head. On the box: harness tsc clean; id-share, wins-through, dud-census, growth-pays, growth-table, route-unread,
  no-cruise, boss-threatens 51 of 51; machine estimate, hyck-estimate, id-estimate 11 of 11; ledger check ok.
- Note (not mended): a budget is thread-seconds spent wherever the tool runs, but estimate.ts divides every estimate by
  the other machine's speed; on the box (0.8) a budgeted chunk's wall time is priced a fifth long, so its wall budget
  is that much more generous. Harmless; said here.
- LN378 binding: done at the end of item 3 (the cause on a budget is LN378's too), as IB's line with the new tests.
- Step 2 done. harness/test/lanes-run/id-regate.test.ts (bdf6c86d3) red on the box at the unmended advance.ts: "expected
  'regated T5: round 1's gate read agai…' not to match /T5 holds at its gate/". Mend (next commit): measuresFirst reads
  a job's stuck stop only for a start made since the gate was last read again by hand (`starts > 0`); the regate's
  advance then starts the job, and a start since the regate that sticks holds the stage again. Green with IC's
  ic-alone.test.ts (2 of 2, box).

## Item 4: one decision's work (late note LN394 of last-train)

Theory before step 3's run (written before running it). The slow decisions are fight decisions (a3_devil turn 7),
so the inner T2 turn search (bot p4's SearchBot; t2 probes and distinct on), not the hub lookahead. Its node cap
(`maxNodes` 120) bounds expansions, but not what one node costs: every child gets a `leafValue`, which, for a game whose
defining module grows its end-of-turn payloads (`search.grow`), grows rows under the beam until none grows (no bound on
rounds), twice with the probes (rank and the kill probe), plus a `short` replay for each losing row, each payload one
`endTurnThroughEnemyTurn`. So one decision is about nodes x children x grown payloads x an enemy turn, and on a turn with
a hand of 6 and a long enemy turn the grown payloads multiply. The step counter (`SearchCounter.steps`, engine calls)
counts this work; a decision that took 624 s will show a step count orders of magnitude over a 1 s one. The chunk at
the lane's head (6d35bfcb2) on the box at about 0.8 of the Mac's speed a worker: about 3,200 s.
