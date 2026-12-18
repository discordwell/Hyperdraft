# A3 r1 p1 author-6-p-dread (P-dread): notes

- Started. Lane: yard-trunk-lanes/harness (branch yard/beast/A3). My paths: games/beast/mechanics/cage/pool/dread.ts, games/beast/mechanics/cage/ops/dread.ts, games/beast/test/pool/dread.test.ts.
- Read: worker.md, brief, late notes (131 rows, LN6..LN416, S1-Q1, S1-Q2; A3-placed LN30, LN176, LN183, LN247, LN256, LN364), contract report, synthesis 5.6/7/8/9.1/10/12, fixer F2/F4, skeleton, types, ops/family.ts, ops/index.ts, rules.ts, value.ts, words.ts, counts.ts, scales.ts, kit.ts, fake-room, cage-fixture.
- Design: DreadState { creep: uid -> card uid ("-" none) -> n; due; haunt/contagion/onDoor/doubleTick: {card,n}[] }. Tick at beforeLoud when `due`; `due` set at turnStart only when a loose thing holds a stack or Overnight is down (so canPlay's dry run of a used-up card is not changed by an idle tick flag). Landing credits each stack's card via loseNerveFrom; Night Light / Found Footage on what goes past the nerve. Burst halves (exact floor of the total), Glow Stick after. Door: Nightmare Fuel gives, stacks of things shut in dropped. Powers: one entry a copy (F4).
- Plan's scalesSaid regexes miss "three quarters of", "all its Creeped Out" (Contagious) and "a third of the big noise" (Ringing Ears): integrator's plan.ts; note in report.
- Built: mechanics/cage/pool/dread.ts (14 cards at the skeleton's shape, synthesis + fixer F2 numbers), mechanics/cage/ops/dread.ts (family: 14 words, landing, count, value, worth, 6 trophies). tsc clean for my files.
- test/pool/dread.test.ts: 66 pass (contract's 32 + words played, landing credit, promise 3, burst halving exact, nothing-to-land writes nothing, trophies, engine fight with LN115 credit and the count, worth, words, spike 8/22/23/72). Planted `due = true` at every turn start: the two regression tests fail; restored.
- Late notes re-read: 131 rows, none new.
- Count claims: raisedBy card and turn (Nightmare Fuel's door, Glow Stick's burst), loweredBy card (Lights Flicker) and turn (a burst); sentence names the door. CREEPED_TIP exported for P-rules' chip.
- Pilot tests (measuring player): Boo! and Night Terrors aimed at the stacked Rat Swarm, Across the Hall from the stacked moth. All pass. (Night Terrors on eyes+moth chose the fresh Eyes: the moth's stack already ran it in; the position was wrong, not the player.)
- Fire probe (scratch fire.ts, measuring player, Hard): all 14 Dread cards played; trophies fire (bedtime, footage, nightLight, glow, ticked, halved events seen).
- Readings (56 fights; 7 rooms x 8 seeds): Dread 14 + starter: none 27.6 hp lost -> 26.1 with the leaf's panic term; Found Footage 33.6 (price 0: 27.5, price 1: 30.7: the price is the cause); Bedtime 28.9 in the saturated deck, 20.0 vs 20.9 in the route deck of six. Route deck of six on boss/eyes/pair: 30.8 hp, 2.72 turns; six Surprise! 30.2, 3.11 turns; plain mix 14.9.
- Leaf value now prices the next landing's overflow as panic (SHORT 0.5 a bar); regression test "prices a stack past a thing's nerve below one that fits".
- Art handoff run: 0 added since 01:29Z (my 14 keys were already added by an earlier part's run); keys present.
- Asks filed: A3-card-<14 slugs> (graphics), A3-creeped-count (graphics).
- dread.test.ts: 70 pass. Whole beast suite: no failure names a Dread card; stub-vs-mine diff: mine adds no failure.
- Late notes re-read: 131 rows, none new.
