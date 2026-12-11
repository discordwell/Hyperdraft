# T5 r8 p1 fixer: notes

## 2026-12-11 start
- Read worker.md, brief, late-notes (LN1..LN109), triage.md.
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay at 6b5a9ac8d; probes-r8.test.ts untracked (triage's).
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r8/p1/fixer
- Findings to fix: F1 (starter, LN109), F2 (Light the Room), F9 (forks settle + picks write back), F3..F8 small words/rules.

## F1: LN109's starter, first readings (dev seeds 0-19, Regular, fork fell-turn's runner via scratch fm.ts)
- STARTER set to pick x3, mattock, chisel, brace x3, wall, lamp (kinds.ts). Seeds unchanged (cairn: Drive Home; mason: Fold; smith: Temper).
- First minute breaks: (a) 28.8%, (b) 22.7% (old starter 51.3% / 1.8%). Wolves at the Door alone 29.2% / Hard 27.8%.
- Probes that do not restore it: snaps on every meadow foe up to 10 (a 38%, b 20%); lit-takes-a-tier (36%/25%); Hone for a Brace (33%/13%); two Hones (30%/8.7%); firstHand 1 or 3; movers kept (swing+grain: 43.7%/22.4%).
- Great Tor alone with the meadow decks: reference 14% Regular, 0% Hard; careless 0%.
- Launched batch1 (snapshot snap1): p34 (7 arms x 200 dev seeds), light-room, mason-blow x5, temper-step x6.

## p34 on the plain starter (200 dev seeds, Hard, strong player)
- cairn alone 0% (dies ~fight 5), built (2 Cairns after 3, 6) 81.5%; mason alone 0% (act1 24%), built (2 walls) 89.5%;
  smith alone (no edge worked) 0%, forged (every edge worked, no card) 99.5% with King first-Work 37/200, built (+2 Picks) 97%.
- So promise 34 holds for cairn and mason; for the smith the forge is the road (seed + forge 99.5%).
## F3-F8 done (words/events); tests: runs.test (LN100 deck pinned), value.test (trace starter pinned), probes-r3 (looker's starter), first-minute it.fails x5 (LN30 lines broken by LN109).
- fell-turn arms on plain starter (20 dev): as-decided 28.8/22.7, five-blocks 38.9/13.6, first-hand-one 31.0/21.7, none 31.1/21.4, flat-keeps 19.2/41.8, flat-open 21.6/42.6. None holds.

## Gate on the plain starter (words fixes in, no F2/F9 yet): pass. Pick +4.3, Mattock +3.3; slot reading top Light the Room +13.4, 1.2x Cairn (bound 0.9). Lab moved to scratch gate1-lab.
## light-room baseline (plain): cairn 81.5->67.0, mason 89.5->80.0, smith(cap2) 49->24; b 81/67/54%; c 12-14%.
## mason-blow re-read (plain): as-decided mason 90.5, b 31.2, c +9.0 (cairn 81.5); strike-base 83.0, 29.0, +1.5.

## F2: Light the Room probes on plain starter (lr.ts, "with" vs p34/fork "without", 200 dev seeds)
- beside: cairn -1.0, mason +3.0, smith(cap2) -12.5. guard on block: +1.0/-4.5/-7.0. beside+guard 6: +6.5/+7.5/+10.5 (gained/lost 24/11, 19/4).
- Took beside + Guard 6 (fixed s(0,6)). Words: "You gain Guard 6 each time it fires." Promises 5, 33, rule course.stands rewritten.
## F9: temper-step re-read (plain): as-decided 99.5 b 4/7/18.5; two-a-step 97.5 b 5.5/3/0; waits 93 never; whole 96 b 39/28.5/29.5; quiet 100; bar-by-place 0.5. Pick two-a-step holds.
- Wrote back foldFresh base, temperPer 2; arms strike-whole, three-a-step; chunks renamed; forks.json from triage's + re-read notes; light-room why PENDING.
- Tests updated: work.test, course.test (numbers), probes-r4. Full delve suite green (601 + 5 expected fail).

## Gate 2 (final lane with LtR beside+Guard 6): FAIL bold.far-stronger on Light the Room +23.6, 2.1x Cairn (bound 1.6).
- Guard 6 with nothing arranged carries the starter in the lab: rejected (LN70). Probing beside-only, guard 2, guard 3 in the lab (str/), then whole runs.
- Filed ask T5-lightroom-leaves (graphics).

## F2 final: beside only (no Guard). Lab: beside +15.2, 1.4x Cairn (bound 1.0) pass; Guard 3 1.8x fail; Guard 6 2.1x fail.
- Whole runs on final tuning (lr3): beside cairn -1.0, mason +3.0, smith(cap2) -2.5 vs without 81.5/80.0/7.5. Guard 6 (fork run b3): +3.5/+13.5/+5.0 but fails gate.
- Final light-room fork + gate3 running (batch4, snap4). Late notes still LN1-LN109 at this read.

## Final (03:40)
- Gate 3 pass (LtR beside only: +15.2, 1.4x). light-room fork final: cairn -1.0, mason +3.0, smith -2.5; b 70.5/63.9/42.4.
- b3: mason-blow as-decided reproduces strike-base (83.0/28.98/+1.5); temper-step reproduces two-a-step (97.5; 5.5/3/0).
- p34 final: cairn 0 -> 81.5, mason 0 -> 80.0, smith forged 97.5 vs +cards 85.5-95.5. fell-turn confirm Hard 27.6/25.4.
- Suite green (601 + 5 expected fail); all game* projects 286 files pass. Report written: results/T5/r8/p1/fixer.md.
- Late notes at last read: LN1..LN109, nothing new.
