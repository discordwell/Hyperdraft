# T5 r6 p1 triage notes

- 2026-12-10 start. Late notes read: LN1..LN70 (LN70 added after brief: placed T5, a harness check for one ability far stronger than the rest).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r6/p1/triage
- Read: job r6 (26 chunks), forks.json (8 closed, spike-bill open), plan.ts (27 promises), T5 r5 fix.md (base), six player reports.
- Job: every fell-turn arm but flat-wall-keeps holds both lines; as decided 49.96/4.52; five-blocks 58.12/2.34 (+8.2). model-a read LN65 on confirm 100-299: as decided Reg 49.14/5.35, Hard 45.92/5.26; five-blocks Reg 56.07/2.94.
- Candidate lane defects to verify: faceLine reads printed tier (a,b,c,d); faceLine no-room called low tier (a,d); Temper alone line (b,c,d,ftb); ring words 1 noise under ring-and-a-half (b,d); synthesis 2.11 one random foe vs six (b); seam dug count with Struck Lode (ftb); tiers line overstates (fta, ftb); Lampstone counts for DH only its Work, unsaid (fta, ftb); His Folk lead listed, not followable (a,c,d,fta); batter line names stopped part (c); light.salt 'no longer' fails wiki check (fta).
- Late notes re-read at this append: LN1..LN70, no new rows.
- Verified in source: faceLine/reach use the card's own tier (index.ts reachesSeam(r.t, h.tier,..)) and call no room a low tier (words.ts faceLine); Temper's alone fires for non-edge cards to its right (work.ts nextEmpty); ring words hard-coded "1 noise" (words.ts 115, 230) while the variant's ring is 15 units; LADDER says every card grows with tier; street lead drawn without caseIsPlayable (core leads.ts drawLead) and delve's street lead targets the cold open (acts.ts); synthesis 2.11 "(the lamp-eater is the pack's one)" false: wolf, stone, thaw, eel, crawler, lamp-eater pick.
- Not defects: Lampstone/Drive Home (DH says "on the course", lamp says it moves off); two Swings = three fires (consistent); Topple's self-snap (rule as written); "11 dug" with Struck Lode (promise 22).
- Verified model-a's LN65 confirm read: as decided Reg 49.14/5.35, Hard 45.92/5.26; five blocks Reg 56.07/2.94 (7,000 fights each).
- dig-price: act-step-sixteen's Old Country 37.1% rests on 17 vs 16 acts of 80 (+0.0125): noise; all arms hold the direction.
- Decisions so far: fell-turn stays four blocks (LN43, LN20(2), routes rule) though five blocks is past the interval; no step_back (T3 kept by owner's words; routes are A3's by LN63).
- Next: write test/probes-r6.test.ts (failing tests), update forks.json settled notes, write report.
- Wrote yard/games/delve/test/probes-r6.test.ts in the lane: 7 tests fail by design (F1 seam line tier, F2 no-room line, F3 Temper idle line, F4 ring words under the variant, F5 tiers line, F6 dead street lead, F7 first move unsaid), 6 guards pass. tsc -p games/delve clean.
- Appended a T5 r6 sentence to each fork's settled.why in bible/forks.json (no arm changed). variants, forks, promises tests pass (44).
- Late notes re-read: LN1..LN70, no new rows.
- Next: the report at results/T5/r6/p1/triage.md, then the result.
- Report written. Late notes re-read before finishing: LN1..LN70, none new. Done.
