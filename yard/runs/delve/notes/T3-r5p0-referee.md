# T3 r5 p0 referee: notes

- Start. Read worker.md, the brief, late notes LN1 to LN71 (none past LN71), the synthesis report, the gate's words
  (graph.ts line 63), the step-back row in the journal.
- Lane: `yard-trunk-lanes/gameplay`. Scratch: `yard-trunk-lanes/delve/scratch/T3/r5/p0/referee`.
- The document: `docs/yard/delve/mechanic/synthesis.md` in the lane (uncommitted), evidence in `synthesis/r5/`.
- Plan: read the document's round 5 parts; check the evidence files against the report's numbers; rerun what is
  cheap (routes measure, a whole-run arm if the lock grants it); hold every row in a table.
- Read the synthesis report and the document's round 5 parts to 9.0 and 13.14. Late notes read again: LN1 to LN71.
- The report's table matches `synthesis/r5/arms.jsonl` row for row (43 arms). Raw run files are in the synthesis
  seat's scratch (`out/runs`, 86 files).
- Built my own scratch copy from the lane by the README's steps (trunk's packages and harness laid over); the
  published `probe.patch` applies clean. Reran the smith's headline arm on confirm seeds 0 to 199: 58.0% [51.1, 64.6],
  edges 95.3%, Drive Home 4.7%: the same to the digit. The simulation was run, and it remakes.
- Launched `probe/batchR.sh` (11 arms): the three roads on confirm seeds 200 to 399; each seed alone; the smith with
  no edge forged and from its second worked edge; Light the Room and Struck Lode in whole runs.
- Seen so far, to check: (a) 6.1's round 5 table still says "a Brace added to the right raises them" (the Brace
  arm's words); (b) 2.4 keeps "No card changes a card to its left" beside Temper reading the whole row; (c) the
  routes tool's own table calls Drive Home and the Fold self-starting and counts 0 arranged routes; (d) LN44's rule
  says "at least two more routes ... beside it and Temper": three roads is one more, not two; (e) the smith's boss
  falls on Work 1 or 2 in two of three traces; (f) the two spikes left start by themselves, and no whole run of
  round 5 reads their decks.
- Late notes read again before this append: 71 rows, none new.
- My arms so far (strong player, Hard, 200 runs, decided rule): confirm seeds 200 to 399: smith 54.5% [47.6, 61.3],
  mason 57.0% [50.1, 63.7], cairn 60.0% [53.1, 66.5] (5 stalled). Pooled with the synthesis's 0 to 199: 56.3%, 56.5%,
  63.3% of 400. The headline holds on unseen seeds.
- The cairn seed alone, no reward taken (confirm 0 to 199): 53.0% [46.1, 59.8], Drive Home 64% of the damage in wins.
  The bare starter is 14.0%. So one card on the first morning is 39 points and the drafted Cairns about 10 more.
- From the synthesis's own run files (not read by it): the smith wins the Act 1 boss on its first Work in 32% of
  runs, the Act 2 boss in 28%, the last boss in 21% (68% by Work 2); 40% of its fights below the meadow end on Work
  1. The mason 0%, the cairn road 13%, 3%, 0%. The mason loses 53 of its 88 lost runs at fight 17.
- Arithmetic on 13.14's hands: one Cairn card must be about 1 in 30 of the pool's non-scaler cards to show under a
  fifth at 96 hands; one wall card about 1 in 60, because 5 of 79 hands with no wall start the Fold.
- targets.ts `routes.one-route` note already says "a route the starter itself carries rides every deck": the band
  was written knowing this case. `routes.count` wants 2 arranged routes; the tool counts 0 under the decided rule (1
  in round 4).
- Words to fix: 6.1 r5 table "a Brace added to the right raises them"; section 7 "each count multiplies with the
  ladder" (Temper's lift is tiers past the top, +10 each: roots-metal over bluesilver adds 20 to 184); 8 "the
  ladder's last step is the smith's road most of all"; the story's "four things that stand and grow".
- Late notes read again before this append: 71 rows, none new.
- Both batches done (15 arms of mine, 200 runs each, all in my scratch `out/arms.jsonl`, raw rows in `out/runs`).
  - Seed alone, no reward taken, confirm 0 to 399: mason 67.5% (270 of 400), cairn 53.8% (215), smith 56.3% (225, the
    synthesis's own arm is this). Drafted by the synthesis's lists: mason 56.5%, cairn 63.3%. Paired by seed the
    mason's seed alone beats its drafted deck 97 to 53.
  - The smith with Drive Home raised right after the wall, then the edges: 63.8% (255 of 400) against 56.3% with the
    edges first; paired 58 to 28. The forge order moves a road as much as the gap between roads.
  - The smith paying from its second worked edge (0, 3, 9, 18): 36.5% against 58.0%.
  - Light the Room: seed alone 0.0% of 200 (Act 1 92%); with lamps, Dazzles, Braces 1.5% (Act 1 85%). Struck Lode:
    seed alone 0.0% (Act 1 81%); with its cards 5.5% (Act 1 76.5%). The bare starter is 14.0% (Act 1 100%).
- Reading of it: each road is won from its first-morning seed; the three are level at 63% to 68% on the best footing
  found; the two spikes left are worse than holding nothing. Next: write the report.
- Late notes read again before this append: 71 rows, none new.
- Routes measure rerun under the decided rule at seed 1: its table is the published one, line for line (0 arranged
  routes; Drive Home and the Fold pool-fed at 16 and 22 of 96 hands; Temper dead; the two spikes self-starting).
- The first minute rerun (fork fell-turn's runner, Hard): confirm 0 to 99 gives 40.5% and 4.2%, the document's
  numbers; confirm 0 to 299: 40.5% and 4.4% under the rule, 46.2% and 5.2% as built (41,326 and 38,515 turns). By
  deck under the rule: starter 43.2 (51.3 as built), mason 34.9 (44.6), edge 45.6 (49.4), lamplight 40.2 (44.0),
  lode 40.8 (41.9).
- Third batch (confirm 0 to 199, paired with the seed alone): mason seed alone 68.0%; with walls up to five 57.0%
  (21 gained, 43 lost); with one more wall 55.0% (16, 42). Cairn seed alone 53.0%; with Cairns up to four 51.5% (21,
  24); with two Braces and two Swing Throughs and no Cairn 66.0% (49, 23). So more of a road's own kind adds nothing
  (Cairns) or costs (walls); the cairn road's drafted lift is cards Drive Home does not count.
- All measuring done: 19 whole-run arms, one routes run, three first-minute runs. Writing the report.
- Late notes read again before finishing: 71 rows, LN1 to LN71, none new.
- Report written: `run/results/T3/r5/p0/referee.md`. Eight findings (worst 8: a road is won from its seed and more
  of its own kind does not lift it), thirteen readings, twelve open items. No code, document or ask changed.
- My scratch holds the copy, `out/arms.jsonl` (19 arms), `out/runs`, `out/routes/X`, `out/fm`, and the three batch
  scripts. No job of mine is left running.
