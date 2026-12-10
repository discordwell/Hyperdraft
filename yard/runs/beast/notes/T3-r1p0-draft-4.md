# T3 r1 p0 draft-4 notes

- 2026-12-10: started. Lane folder (stage where T3): /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness (branch yard/beast/T3).
  Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-4
  Late notes read at start: LN6..LN25.
- Read: worker.md, brief, late notes LN6-LN25, X4 contract, DESIGN 6.1/6.3 (no clock), ledger rows (L9, L62, LN12-cage, B5.16, B5.23...), research.md (findings, 2.3 copy checks, 5, 7, 8), engine-costs.md, capture.md 1/3-7, what-binds.md 3-6, story synthesis (1-6, 12 handoffs to T3), HJ notes (routes), delve plan.
- Engine facts that shape the draft: cards may use only core ops mid-turn (no mech op on cards; no cardPlayed hook) -> ask cardPlayed (M); a fight ends only when the room is clear -> caged thing leaves the board (S) with a core cage verb / a third `how`; module verbs dealHit, addBlock, addEnemy, hesitate, gainGold.
- Design chosen (committed): "One slam a turn". Each thing has fight and a cage line (class = how deep the line sits). At turn end the payload slams ONE cage on a thing at or under its line; a slam scares the room; a thing pushed to 0 bolts (gets away, emboldens the rest). No energy: draw 5, play what you like. Chalk marks on cages (the hundred days, as given: a cage at 100 marks -> every loose thing walks in; variant: lines rise per 10 marks). Risk module: Promises (prize cards), billed 2 health each at the next turn's start, carried across fights. Archetypes: Count Them In (slams this turn), A Hundred Days (marks on the heaviest cage), A Prize Nobody Asked For (promises), Last to Leave (brace).
- Next: write sim in scratch, run, then write docs/yard/beast/mechanic/draft-4.md in the lane, then the report.
- Sim written and run (scratch: sim.py, results.json, 40 dev seeds, ~65 s, one process). Iterations: Prize lure capped at the line (was a one-card boss win); bolts now come back at 3/4 fight (a bolt never clears a room: the search had bolted to win); Count Them In slams only signed things (was self-starting in crowds); Grand Prize = every thing waits (hesitate) for 3 promises; Last to Leave reads brace kept from last turn. All four scalers now read ~0 alone, low among random, high with partners.
- Key numbers: players (Act 1, 280 fights each): random catches 45-54%, greedy/search 95%; HP lost 22-27 vs 10-17. Probe: beam 50 beat beam 10 in 6 of 152 decisions (3.9%), median gap 0.9 health. Prize route strongest (bosses 90% vs baseline 42.5%) -> T5 fork. Hundred fires in 29% of its deck's fights (50% of bosses). Variant as-given 83.6% vs no-clock 83.9% won.
- Late notes re-read: LN26-LN28 added (placed T7), not mine.
- Next: write docs/yard/beast/mechanic/draft-4.md in the lane, belongs check, then report.
- Draft written: yard-trunk-lanes/harness/docs/yard/beast/mechanic/draft-4.md (uncommitted). belongs.py check: 8 hits, all in section 7 (the copy checks name the works on purpose); the second game's title replaced by its id.
- Final sim rerun after adding the `example` deck: results identical. Report written: run/results/T3/r1/p0/draft-4.md.
- Late notes re-read before finishing: LN6-LN28, no new rows.
- Done. Open: F1 (prize route strongest), core asks unfiled (T4's), sim models single fights only.
