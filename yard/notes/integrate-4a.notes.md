# integrate-4a notes (part 4 integration)

## 2026-12-03 session 1

- Read worker.md, README, every author note in notes/.
- Baseline at authors' head: typecheck clean, 1659/1659 tests. Committed authors' work as-is (92370917).
- Step 1 (wiring) done:
  - Samples moved by codemod (scratchpad move_samples.py) into the part 4 file of their group, table order: cards/{bruiser,legwork,grifter,fixer,scholar,bridges,neutral}.ts; relics by hand into relics/{archetype,drinking,neutral,boss}.ts. rewards.ts, relics.ts deleted; cards/index.ts and relics/index.ts aggregate.
  - Grease Palm upgrade -> face(1, [spendLimit +1 turn, draw 2]); Gin Mill setDrunk 4 (part 4 section 0).
  - Enemies: samples into act1/enemies.ts (rat, pickpocket, mugger, goon, butler), act1/elites.ts (Big Sal), act3/enemies.ts (Chorister). enemies.ts (with its provisional block) deleted.
  - Cases: cases/act1.ts samples merged into act1/cases.ts; wine-cellar.ts -> act1/; cases/provisional.ts deleted. Leads: src/leads.ts samples + midpoint (new id a1_midpoint_the_jungle_under_the_viaduct) merged into act1/leads.ts; provisional A1_10/A1_11/STREET deleted. All flags in flags.ts (act1CaseFlags removed).
  - acts.ts: coldOpens/boss from spine, pool = 10 pool leads, elites = [A1_9, A1_10, A1_11], street = 8 street leads.
  - index.ts exports `examples` (wiki request 1).
  - Spine goals put in rule-1 order (symbols.test caught 6).
  - Tests: gameWith skips items identical to content's; author tests filter part 1 samples (helpers SAMPLE_CARDS/SAMPLE_RELICS); lint 6 exemptions for mark_copied, joe_named (Act 3 readers cited).
  - Sim bugs the new content exposed (T2 != brute force): nodeKey missed discard and unseen order (a shuffle after an empty draw), and spendOptions gave a no-symbol card the empty spend's signature (lost Loaded Dice's 1-card Floor). Fixed both; hidden.test twin could reshuffle a 2-card pile into its own order (rotate then).
  - pnpm sim 300 60: 0 problems.
