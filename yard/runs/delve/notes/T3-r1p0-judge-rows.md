# T3 r1 p0 judge-rows: notes

- Lane: `yard-trunk-lanes/gameplay`. Drafts are uncommitted there under `docs/yard/delve/mechanic/`.
- Late notes read at start: LN1 to LN19 (19 rows).
- Gate words (graph.ts T3): contract fits (6.1); three or more growth systems (L9); the risk module writes none of
  the defining module's state (L62).
- Lens: the rows the brief names (L13-story, L13-style, L17; lines L5, L80, L133, L139, P1, P7, P17, LN4), the late
  notes placed at T3 (LN2, LN3, LN10, LN17, LN19), and the gate's three parts.
- Read: the five reports under `run/results/T3/r1/p0/`. Next: each draft's document and its sim output.

## Read so far (late notes re-read: still LN1 to LN19)

- draft-1 (course/bench): search 92.1 vs greedy 68.8 (4,000 fights). Order probe 54.8%, slots-vs-energy 73.9%.
  Spikes laid 76%/66% but no with/without arm. 5 growth systems, product worked (16 -> 22 -> 54). Risk reads `dug`
  only. Walls M (in the way). Residue named: Backpack Hero row. Whetstone renamed Hone (on the list).
  Lamplight unlit Fell = hidden intents per foe. secondWay false. Beam: p90 4,096 arrangements, open.
- draft-2 (dusk): search 85 vs greedy 43 (1,760 / 8,800). Dial has an inside for every pair. Spikes with/without:
  96 vs 44 (edge = roots-metal tier, not a card), 85 vs 58, 73 vs 66. Growth product measured x20.8. M.
  Concerns for my lens: night is one play an hour (Wildfrost count named); Edge's spike is the ladder, so L124
  "each deck" spike in Acts 1-2 is absent for Edge; stalls with L75 (no clock) need a content lint; one-turn leaf
  cannot see the day (A2). Light archetype weak. Whetstone kept though on the list (LN7 open).
- draft-3 (face): search 98 vs greedy 78; one-ply 94-95, so cut order adds little (its own open 7). Confirm pool
  used too. L size (grid, cell target). Wall laid on 15% of expert turns: "survive/build" thin. Seam packed 7-9%.
  3 archetypes, light not one. Spikes: growth lift only, no win arm. Hollows/falls. Whetstone kept.
  Rows: no card touches an enemy; strongest LN2 answer. LN4 digging is the turn itself.

## Read: draft-4, draft-codex, contract A.2, DESIGN 5.5/6.1, story 5.3/6.1/7.4/13, packet 6-8 (late notes: LN1 to LN19)

- A.2's hooks: turnStart, turnEnd, cardPlayed, cardDrawn, enemyDefeated. `mechanic.ts` is not in core yet (X4).
  d1 names a damage-step hook and a fight's-end hook without flagging; d3 an arrival hook; d4 flags an enemy-turn
  hook; codex wants ordered start phases and facts passed between modules; d2 stays inside the list.
- DESIGN 5.5's spike in data: a lasting effect that fires every turn and adds to a scaling stat. d3, d4, codex fit.
  d1's four are flat fight-long statics, no arm run. d2: Fold Wall fits, Cairn flat, Edge's is a tier.
- draft-4: search 93.7 vs greedy 68.9 starter (190 each), Act 1 + one Act 2. Ground binds 60-76%. Kit measured.
  LN2 risk: draw five, one card a pace, Guard, end turn; no energy-probe. L62 "or limits": every arrival takes ground.
  Whetstone by name with adjacency (LN7). Vein dug 19%, worth 0.3 health.
- draft-codex: 111/160 vs 44/160. Maren 0/8, no seam cut by any player, Wide Lamp fired 0/8 alone. "Real choice"
  measure is 73-75% for random too. Spikes carry a rising HP bill (P1 best). Structures are counters, no place.
  Reran sim.mjs: same output.
- Saved outputs checked against the reports for d1, d2, d3, d4: headline numbers match.
- Sims rank: d4, d1, d2, d3, codex. Rows move d1 and d2 up, d4 down (LN2 unproved, limits, LN7).
- Final: d1, d2, d3, d4, codex.

## Written (late notes at last read: LN1 to LN19, unchanged)

- Report: `run/results/T3/r1/p0/judge-rows.md`. Final order changed while writing: draft-2, draft-1, draft-3,
  draft-4, draft-codex. Reason: draft-2 has no row at risk; draft-1's spikes are flat and unproved, and its Fell
  opening (five drawn, three blocks, four hits and four guards) is close to the reference's.
- Sims order as written: draft-4, draft-2, draft-1, draft-3, draft-codex.
- Corrected before finishing: draft-2's `progress` is two measures joined at dusk (it does not fall on a call).
